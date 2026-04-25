import fs from 'fs/promises';
import path from 'path';
import AdmZip from 'adm-zip';
import { glob } from 'glob';
import { createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';
import axios from 'axios';

export class FileService {
  constructor() {
    this.tempDir = path.join(process.cwd(), 'temp');
    this.ensureTempDir();
  }

  async ensureTempDir() {
    try {
      await fs.access(this.tempDir);
    } catch {
      await fs.mkdir(this.tempDir, { recursive: true });
    }
  }

  async saveZipFile(file) {
    const timestamp = Date.now();
    const fileName = `project_${timestamp}.zip`;
    const filePath = path.join(this.tempDir, fileName);
    
    await fs.writeFile(filePath, file.buffer);
    return filePath;
  }

  async extractZip(zipPath, extractTo = null) {
    const extractDir = extractTo || path.join(this.tempDir, `extracted_${Date.now()}`);
    const zip = new AdmZip(zipPath);
    
    await fs.mkdir(extractDir, { recursive: true });
    zip.extractAllTo(extractDir, true);
    
    return extractDir;
  }

  async analyzeProjectStructure(projectPath) {
    const files = await glob('**/*.{js,jsx,ts,tsx,py,java,go,rs,cpp,c,h,html,css,json,md}', {
      cwd: projectPath,
      nodir: true,
      ignore: ['node_modules/**', 'dist/**', 'build/**', '.git/**', '__pycache__/**']
    });

    const stats = {
      totalFiles: files.length,
      extensions: {},
      frameworks: new Set(),
      linesOfCode: 0,
      fileContents: {}
    };

    for (const file of files) {
      const ext = path.extname(file);
      stats.extensions[ext] = (stats.extensions[ext] || 0) + 1;
      
      // Read file content for important files
      if (this.isImportantFile(file)) {
        const fullPath = path.join(projectPath, file);
        const content = await fs.readFile(fullPath, 'utf-8');
        stats.fileContents[file] = content.substring(0, 5000); // Limit content size
        stats.linesOfCode += content.split('\n').length;
        
        // Detect frameworks
        this.detectFrameworks(file, content, stats.frameworks);
      }
    }
    
    stats.frameworks = Array.from(stats.frameworks);
    return stats;
  }

  isImportantFile(filename) {
    const important = [
      'package.json', 'requirements.txt', 'Cargo.toml', 'go.mod',
      'README.md', 'docker-compose.yml', 'Dockerfile',
      'index.js', 'app.js', 'main.py', 'server.js'
    ];
    return important.some(name => filename.includes(name)) || 
           filename.match(/\.(jsx?|tsx?|py|java)$/);
  }

  detectFrameworks(filename, content, frameworksSet) {
    if (filename === 'package.json') {
      if (content.includes('react')) frameworksSet.add('React');
      if (content.includes('vue')) frameworksSet.add('Vue');
      if (content.includes('express')) frameworksSet.add('Express');
      if (content.includes('next')) frameworksSet.add('Next.js');
    }
    if (filename === 'requirements.txt') {
      if (content.includes('django')) frameworksSet.add('Django');
      if (content.includes('flask')) frameworksSet.add('Flask');
    }
  }

  async cleanup(tempPath) {
    try {
      await fs.rm(tempPath, { recursive: true, force: true });
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }
}