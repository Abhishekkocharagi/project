// backend/models/Opportunity.js
const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  // Title
  title: {
    type: String,
    required: [true, 'Opportunity title is required'],
    trim: true
  },
  
  // Type of Opportunity
  type: {
    type: String,
    enum: [
      'notification',
      'admit-card',
      'result',
      'answer-key',
      'scholarship',
      'training',
      'recruitment',
      'syllabus-change',
      'exam-pattern-change',
      'other'
    ],
    required: true
  },
  
  // Description
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: 2000
  },
  
  // Associated Exam
  exam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  
  // External Link
  link: {
    type: String,
    trim: true
  },
  
  // Dates
  publishedDate: {
    type: Date,
    default: Date.now
  },
  deadline: {
    type: Date
  },
  eventDate: {
    type: Date
  },
  
  // Important/Priority
  isPinned: {
    type: Boolean,
    default: false
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  // Additional Details
  details: {
    vacancies: Number,
    eligibility: String,
    fee: String,
    documents: [String],
    importantPoints: [String]
  },
  
  // Attachments
  attachments: [{
    title: String,
    url: String,
    type: {
      type: String,
      enum: ['pdf', 'doc', 'image', 'link']
    }
  }],
  
  // Posted By
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Source
  source: {
    name: String,
    url: String
  },
  
  // Engagement
  views: {
    type: Number,
    default: 0
  },
  savedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Tags
  tags: [String],
  
  // Location (if applicable)
  location: {
    state: String,
    district: String
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled', 'completed'],
    default: 'active'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Verification
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
  
}, {
  timestamps: true
});

// Indexes
opportunitySchema.index({ exam: 1, type: 1 });
opportunitySchema.index({ publishedDate: -1 });
opportunitySchema.index({ deadline: 1, status: 1 });
opportunitySchema.index({ isPinned: -1, priority: -1, publishedDate: -1 });
opportunitySchema.index({ title: 'text', description: 'text', tags: 'text' });

// Virtual for expired status
opportunitySchema.virtual('isExpired').get(function() {
  if (this.deadline) {
    return this.deadline < new Date();
  }
  return false;
});

// Pre-save: Auto-update status based on deadline
opportunitySchema.pre('save', function(next) {
  if (this.deadline && this.deadline < new Date() && this.status === 'active') {
    this.status = 'expired';
  }
  next();
});

// Ensure virtuals are included in JSON
opportunitySchema.set('toJSON', { virtuals: true });
opportunitySchema.set('toObject', { virtuals: true });

module.exports = mongoose.models.Opportunity || mongoose.model('Opportunity', opportunitySchema);