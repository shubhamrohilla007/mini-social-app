const express = require('express');
const catchAsync = require('../utils/catchAsync');
const { validate, validateObjectId } = require('../middleware/validate');
const { isLoggedIn } = require('../middleware/authentication');
const { upload, MAX_IMAGES } = require('../middleware/upload');
const { isPostOwner, isPostAuthor, isCommentAuthor } = require('../middleware/authorization');
const { createPostSchema, updatePostSchema, commentSchema } = require('../validators/postSchemas');
const posts = require('../controllers/postController');

// Mounted at /api/posts.
// Pipeline per route: authenticate -> (upload files) -> validate ids/body -> authorize -> controller.
const router = express.Router();

// Public feed: anyone can read posts.
router.get('/', catchAsync(posts.getPosts));

// Order matters: log in first, so strangers cannot make the server accept file uploads.
router.post('/', isLoggedIn, upload.array('images', MAX_IMAGES), validate(createPostSchema), catchAsync(posts.createPost));

router.put(
  '/:id',
  isLoggedIn,
  validateObjectId('id'),
  upload.array('images', MAX_IMAGES),
  validate(updatePostSchema),
  isPostAuthor,
  catchAsync(posts.updatePost)
);

router.put('/:id/like', isLoggedIn, validateObjectId('id'), catchAsync(posts.toggleLike));

router.post('/:id/comment', isLoggedIn, validateObjectId('id'), validate(commentSchema), catchAsync(posts.addComment));

router.delete('/:id', isLoggedIn, validateObjectId('id'), isPostOwner, catchAsync(posts.deletePost));

router.delete(
  '/:id/comments/:commentId',
  isLoggedIn,
  validateObjectId('id', 'commentId'),
  isCommentAuthor,
  catchAsync(posts.deleteComment)
);

module.exports = router;
