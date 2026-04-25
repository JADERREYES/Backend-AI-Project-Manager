const fs = require('fs').promises;
const path = require('path');

const readCodeFiles = async (folderPath) => {
  const files = [];
  const walk = async (currentPath) => {
    const items = await fs.readdir(currentPath);
    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      const stat = await fs.stat(fullPath);
      if (stat.isDirectory()) {
        await walk(fullPath);
      } else if (
        path.extname(fullPath).match(/\.(js|ts|py|java|php|go|rb|cs)$/)
      ) {
        const content = await fs.readFile(fullPath, 'utf-8');
        files.push({ path: fullPath, content });
      }
    }
  };
  await walk(folderPath);
  return files;
};

module.exports = { readCodeFiles };