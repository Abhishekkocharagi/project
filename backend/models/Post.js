// backend/models/Post.js
const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 3000
  },
  mediaType: {
    type: String,
    enum: ['none', 'image', 'pdf'],
    default: 'none'
  },
  mediaUrl: String,
  examTags: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam'
  }],
  postType: {
    type: String,
    enum: ['regular', 'announcement', 'strategy', 'result'],
    default: 'regular'
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  shares: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sharedAt: { type: Date, default: Date.now }
  }],
  savedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isSponsored: {
    type: Boolean,
    default: false
  },
  visibility: {
    type: String,
    enum: ['public', 'connections', 'private'],
    default: 'public'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ examTags: 1 });
postSchema.index({ isActive: 1 });

module.exports = mongoose.models.Post || mongoose.model('Post', postSchema);