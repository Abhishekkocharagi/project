// backend/server.js - DEBUG VERSION
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files (for uploaded files)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Import routes with error checking
console.log('Loading routes...');

let authRoutes, userRoutes, postRoutes, connectionRoutes, groupRoutes;
let messageRoutes, examRoutes, opportunityRoutes, badgeRoutes, adminRoutes;

try {
  authRoutes = require('./routes/authRoutes');
  console.log('✅ authRoutes loaded');
} catch (err) {
  console.error('❌ Error loading authRoutes:', err.message);
}

try {
  userRoutes = require('./routes/userRoutes');
  console.log('✅ userRoutes loaded');
} catch (err) {
  console.error('❌ Error loading userRoutes:', err.message);
}

try {
  postRoutes = require('./routes/postRoutes');
  console.log('✅ postRoutes loaded');
} catch (err) {
  console.error('❌ Error loading postRoutes:', err.message);
}

try {
  connectionRoutes = require('./routes/connectionRoutes');
  console.log('✅ connectionRoutes loaded:', typeof connectionRoutes);
} catch (err) {
  console.error('❌ Error loading connectionRoutes:', err.message);
}

try {
  groupRoutes = require('./routes/groupRoutes');
  console.log('✅ groupRoutes loaded');
} catch (err) {
  console.error('❌ Error loading groupRoutes:', err.message);
}

try {
  messageRoutes = require('./routes/messageRoutes');
  console.log('✅ messageRoutes loaded');
} catch (err) {
  console.error('❌ Error loading messageRoutes:', err.message);
}

try {
  examRoutes = require('./routes/examRoutes');
  console.log('✅ examRoutes loaded');
} catch (err) {
  console.error('❌ Error loading examRoutes:', err.message);
}

try {
  opportunityRoutes = require('./routes/opportunityRoutes');
  console.log('✅ opportunityRoutes loaded');
} catch (err) {
  console.error('❌ Error loading opportunityRoutes:', err.message);
}

try {
  badgeRoutes = require('./routes/badgeRoutes');
  console.log('✅ badgeRoutes loaded');
} catch (err) {
  console.error('❌ Error loading badgeRoutes:', err.message);
}

try {
  adminRoutes = require('./routes/adminRoutes');
  console.log('✅ adminRoutes loaded');
} catch (err) {
  console.error('❌ Error loading adminRoutes:', err.message);
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'EdLink API is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes - Only use if loaded successfully
if (authRoutes) app.use('/api/auth', authRoutes);
if (userRoutes) app.use('/api/users', userRoutes);
if (postRoutes) app.use('/api/posts', postRoutes);
if (connectionRoutes) app.use('/api/connections', connectionRoutes);
if (groupRoutes) app.use('/api/groups', groupRoutes);
if (messageRoutes) app.use('/api/messages', messageRoutes);
if (examRoutes) app.use('/api/exams', examRoutes);
if (opportunityRoutes) app.use('/api/opportunities', opportunityRoutes);
if (badgeRoutes) app.use('/api/badges', badgeRoutes);
if (adminRoutes) app.use('/api/admin', adminRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 EdLink Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;