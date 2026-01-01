console.log('🔍 Testing route loading with middleware...\n');

// Test auth middleware first
console.log('1️⃣ Loading auth middleware...');
const auth = require('./middleware/auth');
console.log('   Exported keys:', Object.keys(auth));
console.log('   protect:', typeof auth.protect);
console.log('   admin:', typeof auth.admin);

// Test controllers
console.log('\n2️⃣ Loading controllers...');
const opportunityController = require('./controllers/opportunityController');
const badgeController = require('./controllers/badgeController');
const adminController = require('./controllers/adminController');

console.log('   opportunityController.createOpportunity:', typeof opportunityController.createOpportunity);
console.log('   badgeController.createBadge:', typeof badgeController.createBadge);
console.log('   adminController.getDashboardStats:', typeof adminController.getDashboardStats);

// Now test route loading
console.log('\n3️⃣ Loading routes...');

try {
  const opportunityRoutes = require('./routes/opportunityRoutes');
  console.log('   ✅ opportunityRoutes loaded');
} catch (error) {
  console.log('   ❌ opportunityRoutes failed:', error.message);
}

try {
  const badgeRoutes = require('./routes/badgeRoutes');
  console.log('   ✅ badgeRoutes loaded');
} catch (error) {
  console.log('   ❌ badgeRoutes failed:', error.message);
}

try {
  const adminRoutes = require('./routes/adminRoutes');
  console.log('   ✅ adminRoutes loaded');
} catch (error) {
  console.log('   ❌ adminRoutes failed:', error.message);
}

console.log('\n✨ Test complete!');