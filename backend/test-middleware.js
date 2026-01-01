// backend/test-middleware.js
// Run: node test-middleware.js

console.log('🔍 Testing middleware exports...\n');

try {
  const auth = require('./middleware/auth');
  
  console.log('auth module:', typeof auth);
  console.log('auth.protect:', typeof auth.protect);
  console.log('auth.isAdmin:', typeof auth.isAdmin);
  console.log('auth.restrictTo:', typeof auth.restrictTo);
  
  if (typeof auth.protect === 'function') {
    console.log('✅ protect is exported correctly');
  } else {
    console.log('❌ protect is NOT a function!');
  }
  
  if (typeof auth.isAdmin === 'function') {
    console.log('✅ isAdmin is exported correctly');
  } else {
    console.log('❌ isAdmin is NOT a function!');
  }
  
  if (typeof auth.restrictTo === 'function') {
    console.log('✅ restrictTo is exported correctly');
  } else {
    console.log('❌ restrictTo is NOT a function!');
  }
  
  console.log('\n✨ Middleware check complete!\n');
  
} catch (error) {
  console.error('❌ Error loading middleware:', error.message);
  console.error('\nFull error:', error);
}