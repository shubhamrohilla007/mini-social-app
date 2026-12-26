const Post = require('../models/Post');
const ExpressError = require('../utils/ExpressError');
const catchAsync = require('../utils/catchAsync');

// AUTHORIZATION: "are you allowed to do this?"
// These run AFTER isLoggedIn, so req.user is always set.
// Admins can moderate (delete) any post or comment.

const isAdmin = (user) => user.role === 'admin';

// Only the author of a post (or an admin) may modify / delete it.
// The loaded post is stored on req.post so the controller does not query it again.
module.exports.isPostOwner = catchAsync(async (req, res, next) => {
  // +imageIds: the controller needs the Cloudinary ids to delete the post's images too.
  const post = await Post.findById(req.params.id).select('+imageIds');
  if (!post) throw new ExpressError(404, 'Post not found');

  const isOwner = post.author.userId.equals(req.user._id);
  if (!isOwner && !isAdmin(req.user)) throw new ExpressError(403, 'You are not the owner of this post');

  req.post = post;
  next();
});

// Editing is stricter than deleting: only the author may change a post, not even an admin.
module.exports.isPostAuthor = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id).select('+imageIds');
  if (!post) throw new ExpressError(404, 'Post not found');
  if (!post.author.userId.equals(req.user._id)) {
    throw new ExpressError(403, 'You can only edit your own post');
  }

  req.post = post;
  next();
});

// A comment can be deleted by its author, by the owner of the post it is on, or by an admin.
module.exports.isCommentAuthor = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ExpressError(404, 'Post not found');

  const comment = post.comments.id(req.params.commentId);
  if (!comment) throw new ExpressError(404, 'Comment not found');

  const isAuthor = comment.username === req.user.username;
  const isPostOwner = post.author.userId.equals(req.user._id);
  if (!isAuthor && !isPostOwner && !isAdmin(req.user)) {
    throw new ExpressError(403, 'You are not allowed to delete this comment');
  }

  req.post = post;
  req.comment = comment;
  next();
});
