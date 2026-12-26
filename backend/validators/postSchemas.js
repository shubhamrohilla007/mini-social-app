const Joi = require('joi');

// Posts are sent as multipart/form-data: "text" is a normal field and the images are files
// (handled by the upload middleware). Whether at least one of them is present is checked in the controller.
module.exports.createPostSchema = Joi.object({
  text: Joi.string().trim().allow('').max(1000).default('').messages({
    'string.max': 'Post text is limited to 1000 characters',
  }),
});

// Edit: new text plus the URLs of images to remove. New images arrive as files.
module.exports.updatePostSchema = Joi.object({
  text: Joi.string().trim().allow('').max(1000).default('').messages({
    'string.max': 'Post text is limited to 1000 characters',
  }),
  removeImages: Joi.array().items(Joi.string()).single().default([]),
});

module.exports.commentSchema = Joi.object({
  text: Joi.string().trim().min(1).max(500).required().messages({
    'string.empty': 'Write a comment first',
    'any.required': 'Write a comment first',
    'string.max': 'Comments are limited to 500 characters',
  }),
});
