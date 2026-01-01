// backend/models/Group.js
const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    maxlength: 1000
  },
  groupType: {
    type: String,
    enum: ['exam', 'district', 'batch', 'general'],
    required: true
  },
  examType: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam'
  },
  location: {
    district: String,
    state: String
  },
  coverImage: String,
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  moderators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    joinedAt: { type: Date, default: Date.now },
    role: { type: String, enum: ['member', 'moderator'], default: 'member' }
  }],
  posts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post'
  }],
  privacy: {
    type: String,
    enum: ['public', 'private'],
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
groupSchema.index({ groupType: 1, isActive: 1 });
groupSchema.index({ examType: 1 });
groupSchema.index({ 'location.district': 1, 'location.state': 1 });

module.exports = mongoose.models.Group || mongoose.model('Group', groupSchema);