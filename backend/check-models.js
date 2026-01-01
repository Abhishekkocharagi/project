// backend/check-models.js
// Run this to check all model files: node check-models.js

const fs = require('fs');
const path = require('path');

const modelFiles = [
  'User.js',
  'Post.js',
  'Comment.js',
  'Connection.js',
  'Group.js',
  'Message.js',
  'Exam.js',
  'Opportunity.js',
  'Badge.js'
];

console.log('🔍 Checking model files...\n');

modelFiles.forEach(file => {
  const filePath = path.join(__dirname, 'models', file);
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    console.log(`❌ ${file} - FILE NOT FOUND`);
    return;
  }
  
  // Try to require the file
  try {
    const Model = require(filePath);
    
    if (typeof Model === 'function' && Model.modelName) {
      console.log(`✅ ${file} - OK (Model: ${Model.modelName})`);
    } else if (typeof Model === 'function') {
      console.log(`✅ ${file} - OK (exports function)`);
    } else {
      console.log(`❌ ${file} - exports ${typeof Model} (WRONG! Should export mongoose model)`);
    }
  } catch (err) {
    console.log(`❌ ${file} - ERROR: ${err.message}`);
  }
});

console.log('\n✨ Check complete!\n');
console.log('Expected: All files should export a mongoose model');
console.log('If any file shows ❌, that file needs to be fixed.\n');