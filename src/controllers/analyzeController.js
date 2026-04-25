import { FileService } from '../services/fileService.js';
import { RepoService } from '../services/repoService.js';
import { AIService } from '../services/aiService.js';
import Project from '../models/Project.js';
import path from 'path';

const fileService = new FileService();
const repoService = new RepoService();
const aiService = new AIService();

export const analyzeProject = async (req, res) => {
  let tempPath = null;
  
  try {
    const { uploadType } = req.body;
    let projectPath;
    let source;
    let projectName = 'proyecto';
    
    // Validate input
    if (uploadType === 'zip' && !req.file) {
      return res.status(400).json({ error: 'No ZIP file uploaded' });
    }
    
    if (uploadType === 'url' && !req.body.repoUrl) {
      return res.status(400).json({ error: 'No repository URL provided' });
    }
    
    // Create project record
    const project = new Project({
      projectName: projectName,
      projectType: uploadType,
      source: uploadType === 'zip' ? req.file.originalname : req.body.repoUrl,
      status: 'processing'
    });
    await project.save();
    
    // Process based on upload type
    if (uploadType === 'zip') {
      const zipPath = await fileService.saveZipFile(req.file);
      projectPath = await fileService.extractZip(zipPath);
      tempPath = path.dirname(zipPath);
      projectName = req.file.originalname.replace('.zip', '');
    } else {
      projectPath = await repoService.cloneRepository(req.body.repoUrl);
      tempPath = projectPath;
      projectName = repoService.getRepoNameFromUrl(req.body.repoUrl);
    }
    
    // Analyze project structure
    const stats = await fileService.analyzeProjectStructure(projectPath);
    
    // Generate AI report
    const report = await aiService.analyzeProject(stats, projectName);
    
    // Update project record
    project.projectName = projectName;
    project.report = report;
    project.summary = {
      totalFiles: stats.totalFiles,
      frameworks: stats.frameworks,
      linesOfCode: stats.linesOfCode
    };
    project.status = 'completed';
    project.metadata = {
      linesOfCode: stats.linesOfCode,
      frameworks: stats.frameworks,
      fileSize: req.file?.size
    };
    await project.save();
    
    // Cleanup temp files
    if (tempPath) {
      await fileService.cleanup(tempPath);
    }
    
    res.json({
      success: true,
      report: report,
      projectId: project._id,
      summary: project.summary
    });
    
  } catch (error) {
    console.error('Analysis error:', error);
    
    // Cleanup on error
    if (tempPath) {
      await fileService.cleanup(tempPath);
    }
    
    res.status(500).json({
      error: error.message,
      success: false
    });
  }
};

export const getProjectReport = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findById(id);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json({
      success: true,
      project: project
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }).limit(50);
    res.json({
      success: true,
      projects: projects
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};