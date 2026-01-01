// backend/fix-models.js
// Run this to automatically fix all model exports: node fix-models.js

const fs = require('fs');
const path = require('path');

const models = [
  { file: 'User.js', name: 'User', schema: 'userSchema' },
  { file: 'Post.js', name: 'Post', schema: 'postSchema' },
  { file: 'Comment.js', name: 'Comment', schema: 'commentSchema' },
  { file: 'Connection.js', name: 'Connection', schema: 'connectionSchema' },
  { file: 'Group.js', name: 'Group', schema: 'groupSchema' },
  { file: 'Message.js', name: 'Message', schema: 'messageSchema' },
  { file: 'Exam.js', name: 'Exam', schema: 'examSchema' },
  { file: 'Opportunity.js', name: 'Opportunity', schema: 'opportunitySchema' },
  { file: 'Badge.js', name: 'Badge', schema: 'badgeSchema' }
];

console.log('🔧 Fixing model exports...\n');

models.forEach(({ file, name, schema }) => {
  const filePath = path.join(__dirname, 'models', file);
  
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  ${file} not found, skipping...`);
    return;
  }
  
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Check current export pattern
    const oldPattern1 = `module.exports = mongoose.model('${name}', ${schema});`;
    const oldPattern2 = `module.exports = mongoose.model("${name}", ${schema});`;
    
    const newPattern = `module.exports = mongoose.models.${name} || mongoose.model('${name}', ${schema});`;
    
    // Replace if old pattern exists
    if (content.includes(oldPattern1)) {
      content = content.replace(oldPattern1, newPattern);
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Fixed ${file}`);
    } else if (content.includes(oldPattern2)) {
      content = content.replace(oldPattern2, newPattern);
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Fixed ${file}`);
    } else if (content.includes(`mongoose.models.${name}`)) {
      console.log(`✓  ${file} already fixed`);
    } else {
      console.log(`⚠️  ${file} has custom export, please check manually`);
    }
  } catch (error) {
    console.log(`❌ Error fixing ${file}: ${error.message}`);
  }
});

console.log('\n✨ Done! Run "node check-models.js" to verify.\n');