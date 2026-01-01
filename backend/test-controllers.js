console.log('🔍 Testing controller imports...\n');

// Test Badge Controller
try {
  console.log('Testing badgeController...');
  const badgeController = require('./controllers/badgeController');
  console.log('✅ badgeController loaded');
  console.log('   Functions:', Object.keys(badgeController));
} catch (error) {
  console.error('❌ badgeController failed:', error.message);
}

// Test Opportunity Controller
try {
  console.log('\nTesting opportunityController...');
  const opportunityController = require('./controllers/opportunityController');
  console.log('✅ opportunityController loaded');
  console.log('   Functions:', Object.keys(opportunityController));
} catch (error) {
  console.error('❌ opportunityController failed:', error.message);
}

// Test Admin Controller
try {
  console.log('\nTesting adminController...');
  const adminController = require('./controllers/adminController');
  console.log('✅ adminController loaded');
  console.log('   Functions:', Object.keys(adminController));
} catch (error) {
  console.error('❌ adminController failed:', error.message);
}

console.log('\n✨ Test complete!');