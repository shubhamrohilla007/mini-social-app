const mongoose = require('mongoose');

// Collection 1 of 2: users
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
      match: /^[a-zA-Z0-9_]+$/,
    },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // bcrypt hash. select:false keeps it out of every query unless asked for with .select('+password').
    password: { type: String, required: true, select: false },
    // Used for authorization: admins may moderate (delete) any post or comment.
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
