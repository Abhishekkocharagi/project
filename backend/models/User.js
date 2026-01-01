const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password by default
  },
  role: {
    type: String,
    enum: ['student', 'mentor', 'academy', 'admin'],
    default: 'student'
  },
  profilePhoto: {
    type: String,
    default: ''
  },
  coverPhoto: {
    type: String,
    default: ''
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  phone: {
    type: String,
    trim: true
  },
  location: {
    district: {
      type: String,
      trim: true
    },
    state: {
      type: String,
      trim: true,
      default: 'Karnataka'
    }
  },
  
  // Student specific fields
  examGoals: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam'
  }],
  attemptHistory: [{
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam'
    },
    year: {
      type: Number,
      min: 2000,
      max: 2100
    },
    result: {
      type: String,
      enum: ['Selected', 'Not Selected', 'Appeared', 'Pending']
    },
    rank: Number,
    score: Number,
    notes: String
  }],
  strengths: [{
    type: String,
    trim: true
  }],
  weaknesses: [{
    type: String,
    trim: true
  }],
  achievements: [{
    type: String,
    trim: true
  }],
  notes: [{
    title: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    description: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Mentor specific fields
  isVerified: {
    type: Boolean,
    default: false
  },
  specialization: [{
    type: String,
    trim: true
  }],
  experience: {
    type: Number,
    min: 0,
    max: 50
  },
  coursesOffered: [{
    title: {
      type: String,
      required: true
    },
    description: String,
    price: {
      type: Number,
      min: 0
    },
    duration: String,
    syllabus: [String],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Academy specific fields
  academyName: {
    type: String,
    trim: true
  },
  establishedYear: {
    type: Number,
    min: 1900,
    max: new Date().getFullYear()
  },
  website: {
    type: String,
    trim: true
  },
  batches: [{
    name: {
      type: String,
      required: true
    },
    examType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam'
    },
    schedule: String,
    fees: {
      type: Number,
      min: 0
    },
    startDate: Date,
    endDate: Date,
    capacity: Number,
    enrolled: {
      type: Number,
      default: 0
    }
  }],
  results: [{
    year: {
      type: Number,
      required: true
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam'
    },
    description: String,
    selectedCount: {
      type: Number,
      min: 0
    },
    totalAppeared: Number,
    highlights: [String]
  }],
  
  // Common fields for all users
  badges: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Badge'
  }],
  streak: {
    current: {
      type: Number,
      default: 0,
      min: 0
    },
    longest: {
      type: Number,
      default: 0,
      min: 0
    },
    lastActivity: {
      type: Date,
      default: Date.now
    }
  },
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Account status
  isActive: {
    type: Boolean,
    default: true
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  blockReason: String,
  
  // Metadata
  lastLoginAt: Date,
  loginCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true, // Adds createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1, isBlocked: 1 });
userSchema.index({ examGoals: 1 });
userSchema.index({ 'location.district': 1, 'location.state': 1 });

// Virtual for followers count
userSchema.virtual('followersCount').get(function() {
  return this.followers ? this.followers.length : 0;
});

// Virtual for following count
userSchema.virtual('followingCount').get(function() {
  return this.following ? this.following.length : 0;
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash if password is modified
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    // Generate salt and hash password
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password for login
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Method to update last login
userSchema.methods.updateLastLogin = async function() {
  this.lastLoginAt = new Date();
  this.loginCount += 1;
  await this.save({ validateBeforeSave: false });
};

// Static method to find active users
userSchema.statics.findActive = function(query = {}) {
  return this.find({ ...query, isActive: true, isBlocked: false });
};

// Static method to find by role
userSchema.statics.findByRole = function(role) {
  return this.find({ role, isActive: true, isBlocked: false });
};

// Method to check if user can perform admin actions
userSchema.methods.isAdmin = function() {
  return this.role === 'admin';
};

// Method to check if user is mentor or academy
userSchema.methods.canTeach = function() {
  return this.role === 'mentor' || this.role === 'academy';
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);