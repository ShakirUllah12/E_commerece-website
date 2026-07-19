const fs = require('fs');
const path = require('path');

const targets = [
  path.join(__dirname, 'frontend'),
  path.join(__dirname, '.claude-dev-helper')
];

function deleteRecursive(targetPath) {
  if (!fs.existsSync(targetPath)) return;
  
  const stats = fs.lstatSync(targetPath);
  if (stats.isDirectory()) {
    fs.readdirSync(targetPath).forEach(file => {
      deleteRecursive(path.join(targetPath, file));
    });
    try {
      fs.rmdirSync(targetPath);
      console.log(`Deleted folder: ${targetPath}`);
    } catch (e) {
      console.error(`Error deleting folder ${targetPath}:`, e.message);
    }
  } else {
    try {
      fs.unlinkSync(targetPath);
      console.log(`Deleted file: ${targetPath}`);
    } catch (e) {
      console.error(`Error deleting file ${targetPath}:`, e.message);
    }
  }
}

console.log('Starting cleanup of old files...');
targets.forEach(target => deleteRecursive(target));
console.log('Cleanup finished! You can now ask the AI to generate the clean project.');
