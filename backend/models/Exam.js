// backend/models/Exam.js
const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Exam name is required'],
    trim: true
  },
  shortCode: {
    type: String,
    required: [true, 'Exam short code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    enum: {
      values: ['civil_services', 'police', 'banking', 'teaching', 'technical', 'other'],
      message: '{VALUE} is not a valid category'
    },
    required: [true, 'Exam category is required']
  },
  conductingBody: {
    type: String,
    required: [true, 'Conducting body is required'],
    trim: true
  },
  eligibility: {
    education: {
      type: String,
      trim: true
    },
    ageLimit: {
      type: String,
      trim: true
    }
  },
  subjects: [{
    type: String,
    trim: true
  }],
  pattern: {
    prelims: {
      type: String,
      trim: true
    },
    mains: {
      type: String,
      trim: true
    },
    interview: {
      type: String,
      trim: true
    }
  },
  icon: {
    type: String,
    default: '📚'
  },
  totalSeats: {
    type: Number,
    min: 0
  },
  applicationFee: {
    general: Number,
    obc: Number,
    scst: Number
  },
  importantDates: {
    notificationDate: Date,
    applicationStart: Date,
    applicationEnd: Date,
    examDate: Date,
    resultDate: Date
  },
  officialWebsite: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for faster queries
examSchema.index({ shortCode: 1 });
examSchema.index({ category: 1, isActive: 1 });
examSchema.index({ name: 'text', description: 'text' });

// Virtual for URL-friendly slug
examSchema.virtual('slug').get(function() {
  return this.shortCode.toLowerCase().replace(/[^a-z0-9]/g, '-');
});

// Method to get active exams count
examSchema.statics.getActiveCount = function() {
  return this.countDocuments({ isActive: true });
};

// Method to get exams by category
examSchema.statics.getByCategory = function(category) {
  return this.find({ category, isActive: true }).sort({ name: 1 });
};

module.exports = mongoose.models.Exam || mongoose.model('Exam', examSchema);