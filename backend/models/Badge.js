// backend/models/Badge.js
const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
  },
  icon: {
    type: String,
    default: '🏆'
  },
  category: {
    type: String,
    enum: ['streak', 'achievement', 'contributor', 'special'],
    required: true
  },
  criteria: {
    type: String,
    required: true
  },
  points: {
    type: Number,
    default: 0
  },
  color: {
    type: String,
    default: '#FFD700' // Gold color
  }
}, {
  timestamps: true
});

// Index for faster queries
badgeSchema.index({ category: 1 });
badgeSchema.index({ points: -1 });

module.exports = mongoose.models.Badge || mongoose.model('Badge', badgeSchema);