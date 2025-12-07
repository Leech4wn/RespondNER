const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  timestamp: { type: Date, required: true },
  extractedPost: { type: String, required: true },
  namedEntities: { type: String },
  is_flagged: { type: Boolean, default: false }, // NEW: Add this field
}, { timestamps: true });

const Post = mongoose.model('Post', postSchema);

module.exports = Post;