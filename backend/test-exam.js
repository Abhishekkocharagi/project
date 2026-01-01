console.log('🔍 Testing examRoutes...\n');

console.log('1️⃣ Loading examController...');
const examController = require('./controllers/examController');
console.log('   Exported functions:', Object.keys(examController));

console.log('\n2️⃣ Loading auth middleware...');
const { protect, admin } = require('./middleware/auth');
console.log('   protect:', typeof protect);
console.log('   admin:', typeof admin);

console.log('\n3️⃣ Loading examRoutes...');
try {
  const examRoutes = require('./routes/examRoutes');
  console.log('   ✅ examRoutes loaded successfully');
} catch (error) {
  console.log('   ❌ examRoutes failed:', error.message);
  console.log('   Stack:', error.stack);
}