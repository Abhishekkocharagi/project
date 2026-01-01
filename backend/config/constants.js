// backend/config/constants.js

// User Roles
exports.USER_ROLES = {
  STUDENT: 'student',
  MENTOR: 'mentor',
  ACADEMY: 'academy',
  ADMIN: 'admin'
};

// Post Types
exports.POST_TYPES = {
  REGULAR: 'regular',
  ANNOUNCEMENT: 'announcement',
  STRATEGY: 'strategy',
  RESULT: 'result'
};

// Media Types
exports.MEDIA_TYPES = {
  NONE: 'none',
  IMAGE: 'image',
  PDF: 'pdf'
};

// Visibility Types
exports.VISIBILITY_TYPES = {
  PUBLIC: 'public',
  CONNECTIONS: 'connections',
  PRIVATE: 'private'
};

// Connection Status
exports.CONNECTION_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected'
};

// Group Types
exports.GROUP_TYPES = {
  EXAM: 'exam',
  DISTRICT: 'district',
  BATCH: 'batch',
  GENERAL: 'general'
};

// Group Privacy
exports.GROUP_PRIVACY = {
  PUBLIC: 'public',
  PRIVATE: 'private'
};

// Message Types
exports.MESSAGE_TYPES = {
  TEXT: 'text',
  FILE: 'file'
};

// Exam Categories
exports.EXAM_CATEGORIES = {
  CIVIL_SERVICES: 'civil_services',
  POLICE: 'police',
  BANKING: 'banking',
  TEACHING: 'teaching',
  TECHNICAL: 'technical',
  OTHER: 'other'
};

// Opportunity Types
exports.OPPORTUNITY_TYPES = {
  NOTIFICATION: 'notification',
  ADMIT_CARD: 'admit_card',
  RESULT: 'result',
  SCHOLARSHIP: 'scholarship',
  TRAINING: 'training'
};

// Badge Categories
exports.BADGE_CATEGORIES = {
  STREAK: 'streak',
  ACHIEVEMENT: 'achievement',
  CONTRIBUTOR: 'contributor',
  SPECIAL: 'special'
};

// File Upload Limits
exports.FILE_LIMITS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
};

// Pagination
exports.PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
};

// Streak Settings
exports.STREAK_SETTINGS = {
  HOURS_TO_MAINTAIN: 24, // Hours within which user must be active to maintain streak
  GRACE_PERIOD_HOURS: 2 // Extra grace period
};

// Indian States
exports.INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

// Karnataka Districts (for default state)
exports.KARNATAKA_DISTRICTS = [
  'Bagalkot',
  'Ballari',
  'Belagavi',
  'Bengaluru Rural',
  'Bengaluru Urban',
  'Bidar',
  'Chamarajanagar',
  'Chikkaballapur',
  'Chikkamagaluru',
  'Chitradurga',
  'Dakshina Kannada',
  'Davanagere',
  'Dharwad',
  'Gadag',
  'Hassan',
  'Haveri',
  'Kalaburagi',
  'Kodagu',
  'Kolar',
  'Koppal',
  'Mandya',
  'Mysuru',
  'Raichur',
  'Ramanagara',
  'Shivamogga',
  'Tumakuru',
  'Udupi',
  'Uttara Kannada',
  'Vijayapura',
  'Yadgir'
];

// Response Messages
exports.MESSAGES = {
  SUCCESS: {
    REGISTER: 'Registration successful',
    LOGIN: 'Login successful',
    LOGOUT: 'Logged out successfully',
    UPDATE: 'Updated successfully',
    DELETE: 'Deleted successfully',
    CREATE: 'Created successfully',
    UPLOAD: 'Upload successful'
  },
  ERROR: {
    SERVER: 'Internal server error',
    NOT_FOUND: 'Resource not found',
    UNAUTHORIZED: 'Not authorized',
    INVALID_CREDENTIALS: 'Invalid credentials',
    VALIDATION: 'Validation error',
    DUPLICATE: 'Resource already exists',
    FORBIDDEN: 'Access forbidden'
  }
};

// HTTP Status Codes
exports.STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SERVER_ERROR: 500
};