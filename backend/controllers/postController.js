const Post = require('../models/Post');
const ExpressError = require('../utils/ExpressError');
const { uploadImages, deleteImages } = require('../utils/cloudinaryUpload');
const { MAX_IMAGES } = require('../middleware/upload');

// Adds likesCount / commentsCount so the client never has to count arrays itself.
const withCounts = (post) => ({
  ...post,
  likesCount: (post.likes || []).length,
  commentsCount: (post.comments || []).length,
});

const SORTS = {
  latest: { createdAt: -1 },
  liked: { likesCount: -1, createdAt: -1 },
  commented: { commentsCount: -1, createdAt: -1 },
};

// GET /api/posts?page=1&limit=10&sort=latest|liked|commented   (public)
module.exports.getPosts = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 30);
  const sort = SORTS[req.query.sort] || SORTS.latest;

  // Aggregation computes the counts in the database so we can sort by them, then paginates.
  const [posts, total] = await Promise.all([
    Post.aggregate([
      {
        $addFields: {
          likesCount: { $size: { $ifNull: ['$likes', []] } },
          commentsCount: { $size: { $ifNull: ['$comments', []] } },
        },
      },
      { $sort: sort },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { imageIds: 0 } }, // internal field, not needed by the client
    ]),
    Post.countDocuments(),
  ]);

  res.json({ posts, page, totalPages: Math.ceil(total / limit), hasMore: page * limit < total });
};

// POST /api/posts - text, images, or both (multipart/form-data)
// By the time this runs: the user is logged in, multer put the files in req.files,
// and Joi has validated and trimmed req.body.text.
module.exports.createPost = async (req, res) => {
  const { text } = req.body;
  const files = req.files || [];

  if (!text && files.length === 0) throw new ExpressError(400, 'Add some text or an image to post');

  const uploaded = await uploadImages(files); // [{ url, publicId }]

  let post;
  try {
    post = await Post.create({
      author: { userId: req.user._id, username: req.user.username },
      text,
      images: uploaded.map((u) => u.url),
      imageIds: uploaded.map((u) => u.publicId),
    });
  } catch (err) {
    await deleteImages(uploaded.map((u) => u.publicId)); // do not leave orphan images if saving fails
    throw err;
  }

  const result = post.toObject();
  delete result.imageIds;
  res.status(201).json(withCounts(result));
};

// PUT /api/posts/:id - isPostAuthor has already checked permission and loaded req.post
module.exports.updatePost = async (req, res) => {
  const { text, removeImages } = req.body;
  const files = req.files || [];
  const { post } = req;

  // images[i] and imageIds[i] belong to the same file
  const current = post.images.map((url, i) => ({ url, publicId: post.imageIds[i] }));
  const kept = current.filter((img) => !removeImages.includes(img.url));
  const removed = current.filter((img) => removeImages.includes(img.url));

  if (kept.length + files.length > MAX_IMAGES) throw new ExpressError(400, `You can add up to ${MAX_IMAGES} images`);
  if (!text && kept.length + files.length === 0) throw new ExpressError(400, 'A post needs some text or an image');

  const uploaded = await uploadImages(files);
  const all = [...kept, ...uploaded];

  let updated;
  try {
    // $set only these fields, so likes and comments added meanwhile are not overwritten.
    updated = await Post.findByIdAndUpdate(
      post._id,
      { $set: { text, images: all.map((i) => i.url), imageIds: all.map((i) => i.publicId), editedAt: new Date() } },
      { new: true }
    );
    if (!updated) throw new ExpressError(404, 'Post not found');
  } catch (err) {
    await deleteImages(uploaded.map((i) => i.publicId));
    throw err;
  }

  await deleteImages(removed.map((i) => i.publicId).filter(Boolean)); // only after the save succeeded

  const result = updated.toObject();
  delete result.imageIds;
  res.json(withCounts(result));
};

// PUT /api/posts/:id/like - toggles the like of the logged-in user
module.exports.toggleLike = async (req, res) => {
  const { id } = req.params;
  const { username } = req.user;

  const post = await Post.findById(id).select('likes');
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const alreadyLiked = post.likes.includes(username);
  // $addToSet / $pull are atomic, so two quick requests can never create a duplicate like.
  const update = alreadyLiked ? { $pull: { likes: username } } : { $addToSet: { likes: username } };
  const updated = await Post.findByIdAndUpdate(id, update, { new: true });

  res.json({ likes: updated.likes, likesCount: updated.likes.length, liked: !alreadyLiked });
};

// POST /api/posts/:id/comment
module.exports.addComment = async (req, res) => {
  const updated = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { username: req.user.username, text: req.body.text } } },
    { new: true }
  );
  if (!updated) return res.status(404).json({ message: 'Post not found' });

  const comment = updated.comments[updated.comments.length - 1];
  res.status(201).json({ comment, commentsCount: updated.comments.length });
};

// DELETE /api/posts/:id - isPostOwner has already checked permission and loaded req.post
module.exports.deletePost = async (req, res) => {
  await req.post.deleteOne();
  await deleteImages(req.post.imageIds); // also remove the files from Cloudinary
  res.json({ message: 'Post deleted' });
};

// DELETE /api/posts/:id/comments/:commentId - isCommentAuthor has already checked permission
module.exports.deleteComment = async (req, res) => {
  const updated = await Post.findByIdAndUpdate(
    req.params.id,
    { $pull: { comments: { _id: req.params.commentId } } },
    { new: true }
  );
  res.json({ message: 'Comment deleted', commentsCount: updated.comments.length });
};
