// backend/check-routes.js
// Run this to check all route files: node check-routes.js

const fs = require('fs');
const path = require('path');

const routeFiles = [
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
];

console.log('🔍 Checking route files...\n');

routeFiles.forEach(file => {
  const filePath = path.join(__dirname, 'routes', file);
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    console.log(`❌ ${file} - FILE NOT FOUND`);
    return;
  }
  
  // Try to require the file
  try {
    const route = require(filePath);
    
    if (typeof route === 'function') {
      console.log(`✅ ${file} - OK (exports function/router)`);
    } else if (typeof route === 'object' && route !== null) {
      console.log(`⚠️  ${file} - exports object (might be wrong), type: ${typeof route}`);
      console.log(`   Constructor: ${route.constructor?.name}`);
    } else {
      console.log(`❌ ${file} - exports ${typeof route} (WRONG!)`);
    }
  } catch (err) {
    console.log(`❌ ${file} - ERROR: ${err.message}`);
  }
});

console.log('\n✨ Check complete!\n');
console.log('Expected: All files should export a function/router');
console.log('If any file shows ❌ or ⚠️, that file needs to be fixed.\n');