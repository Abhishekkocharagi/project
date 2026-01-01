// backend/verify-all.js
// Complete verification of backend structure
// Run: node verify-all.js

const fs = require('fs');
const path = require('path');

console.log('🔍 EdLink Backend Verification\n');
console.log('================================\n');

// Required directories
const requiredDirs = [
  'config',
  'controllers',
  'middleware',
  'models',
  'routes',
  'utils',
  'uploads'
];

// Required files
const requiredFiles = {
  config: ['db.js', 'constants.js'],
  controllers: [
    'authController.js',
    'userController.js',
    'postController.js',
    'connectionController.js',
    'groupController.js',
    'messageController.js',
    'examController.js',
    'opportunityController.js',
    'badgeController.js',
    'adminController.js'
  ],
  middleware: ['auth.js', 'upload.js', 'errorHandler.js'],
  models: [
    'User.js',
    'Post.js',
    'Comment.js',
    'Connection.js',
    'Group.js',
    'Message.js',
    'Exam.js',
    'Opportunity.js',
    'Badge.js'
  ],
  routes: [
    'authRoutes.js',
    'userRoutes.js',
    'postRoutes.js',
    'connectionRoutes.js',
    'groupRoutes.js',
    'messageRoutes.js',
    'examRoutes.js',
    'opportunityRoutes.js',
    'badgeRoutes.js',
    'adminRoutes.js'
  ],
  utils: ['seedData.js'],
  root: ['server.js', 'package.json', '.env']
};

let errors = [];
let warnings = [];

// Check directories
console.log('📁 Checking directories...');
requiredDirs.forEach(dir => {
  const dirPath = path.join(__dirname, dir);
  if (fs.existsSync(dirPath)) {
    console.log(`  ✅ ${dir}/`);
  } else {
    console.log(`  ❌ ${dir}/ - MISSING`);
    errors.push(`Directory missing: ${dir}/`);
    // Try to create it
    try {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`     ✨ Created ${dir}/`);
    } catch (err) {
      console.log(`     ❌ Could not create: ${err.message}`);
    }
  }
});

console.log('\n📄 Checking files...\n');

// Check files in each directory
Object.entries(requiredFiles).forEach(([dir, files]) => {
  console.log(`${dir}/`);
  files.forEach(file => {
    const filePath = dir === 'root' 
      ? path.join(__dirname, file)
      : path.join(__dirname, dir, file);
    
    if (fs.existsSync(filePath)) {
      // Try to require it if it's a .js file
      if (file.endsWith('.js') && dir !== 'root') {
        try {
          const module = require(filePath);
          console.log(`  ✅ ${file}`);
        } catch (err) {
          console.log(`  ⚠️  ${file} - EXISTS but has errors`);
          console.log(`     Error: ${err.message}`);
          warnings.push(`${dir}/${file}: ${err.message}`);
        }
      } else {
        console.log(`  ✅ ${file}`);
      }
    } else {
      console.log(`  ❌ ${file} - MISSING`);
      errors.push(`${dir}/${file} missing`);
    }
  });
  console.log('');
});

// Check specific model exports
console.log('🔧 Checking model exports...\n');
requiredFiles.models.forEach(file => {
  const filePath = path.join(__dirname, 'models', file);
  if (fs.existsSync(filePath)) {
    try {
      const Model = require(filePath);
      if (Model && Model.modelName) {
        console.log(`  ✅ ${file} → Model: ${Model.modelName}`);
      } else {
        console.log(`  ❌ ${file} → Invalid export`);
        errors.push(`${file} does not export a valid Mongoose model`);
      }
    } catch (err) {
      console.log(`  ❌ ${file} → Error: ${err.message}`);
      errors.push(`${file}: ${err.message}`);
    }
  }
});

// Check route exports
console.log('\n🛣️  Checking route exports...\n');
requiredFiles.routes.forEach(file => {
  const filePath = path.join(__dirname, 'routes', file);
  if (fs.existsSync(filePath)) {
    try {
      const router = require(filePath);
      if (typeof router === 'function') {
        console.log(`  ✅ ${file}`);
      } else {
        console.log(`  ❌ ${file} → Wrong export type: ${typeof router}`);
        errors.push(`${file} does not export a router`);
      }
    } catch (err) {
      console.log(`  ❌ ${file} → Error: ${err.message}`);
      errors.push(`${file}: ${err.message}`);
    }
  }
});

// Check .env file
console.log('\n⚙️  Checking configuration...\n');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasMongoURI = envContent.includes('MONGODB_URI');
  const hasJWTSecret = envContent.includes('JWT_SECRET');
  
  if (hasMongoURI) {
    console.log('  ✅ MONGODB_URI configured');
  } else {
    console.log('  ⚠️  MONGODB_URI not found in .env');
    warnings.push('MONGODB_URI not configured');
  }
  
  if (hasJWTSecret) {
    console.log('  ✅ JWT_SECRET configured');
  } else {
    console.log('  ⚠️  JWT_SECRET not found in .env');
    warnings.push('JWT_SECRET not configured');
  }
} else {
  console.log('  ❌ .env file not found');
  errors.push('.env file missing');
}

// Summary
console.log('\n' + '='.repeat(50));
console.log('📊 SUMMARY\n');

if (errors.length === 0 && warnings.length === 0) {
  console.log('✅ All checks passed! Your backend is ready.');
  console.log('\n🚀 Next steps:');
  console.log('   1. Update .env with your MongoDB URI');
  console.log('   2. Run: npm run seed');
  console.log('   3. Run: npm run dev');
} else {
  if (errors.length > 0) {
    console.log(`❌ ${errors.length} ERROR(S) found:\n`);
    errors.forEach(err => console.log(`   • ${err}`));
  }
  
  if (warnings.length > 0) {
    console.log(`\n⚠️  ${warnings.length} WARNING(S):\n`);
    warnings.forEach(warn => console.log(`   • ${warn}`));
  }
  
  console.log('\n💡 Fix the errors above before running the server.');
}

console.log('\n' + '='.repeat(50) + '\n');