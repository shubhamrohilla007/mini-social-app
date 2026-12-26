const mongoose = require('mongoose');

// Comments are embedded inside the post, so no third collection is needed.
const commentSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Collection 2 of 2: posts
const postSchema = new mongoose.Schema(
  {
    author: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      username: { type: String, required: true },
    },
    text: { type: String, trim: true, maxlength: 1000, default: '' },
    images: { type: [String], default: [] }, // Cloudinary URLs shown in the feed
    // Cloudinary public ids, used only to delete the files when the post is deleted.
    // select:false keeps them out of normal queries.
    imageIds: { type: [String], default: [], select: false },
    likes: { type: [String], default: [] }, // usernames of people who liked
    comments: { type: [commentSchema], default: [] },
    editedAt: { type: Date }, // set only when the author edits (likes/comments also change updatedAt)
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
