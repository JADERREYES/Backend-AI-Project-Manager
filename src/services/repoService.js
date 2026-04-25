import simpleGit from 'simple-git';
import path from 'path';
import fs from 'fs/promises';
import { FileService } from './fileService.js';

export class RepoService {
  constructor() {
    this.fileService = new FileService();
    this.tempDir = path.join(process.cwd(), 'temp', 'repos');
  }

  async cloneRepository(repoUrl) {
    await this.fileService.ensureTempDir();
    await fs.mkdir(this.tempDir, { recursive: true });
    
    const repoName = this.getRepoNameFromUrl(repoUrl);
    const repoPath = path.join(this.tempDir, `${repoName}_${Date.now()}`);
    
    const git = simpleGit();
    await git.clone(repoUrl, repoPath);
    
    return repoPath;
  }

  getRepoNameFromUrl(url) {
    const parts = url.split('/');
    const repoName = parts.pop() || parts.pop();
    return repoName.replace('.git', '');
  }

  async cleanup(repoPath) {
    await this.fileService.cleanup(repoPath);
  }
}