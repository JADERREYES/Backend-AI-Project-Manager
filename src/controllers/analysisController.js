const { readFile, writeFile } = require('fs').promises;
const path = require('path');
const multer = require('multer');
const Project = require('../models/Project');
const { readCodeFiles } = require('../utils/fileUtils');
const { generateReport } = require('../services/aiService');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${file.originalname}`;
    cb(null, name);
  },
});

const upload = multer({ storage });

const analyzeProject = async (req, res) => {
  try {
    const { uploadType } = req.body;
    let folderPath;

    if (uploadType === 'zip') {
      const zipFile = req.file;
      // En este MVP simulamos que el ZIP ya está descomprimido en ./uploads/extracted
      folderPath = path.join(__dirname, '../../uploads/extracted');
    } else if (uploadType === 'url') {
      const repoUrl = req.body.repoUrl;
      // Aquí iría lógica de descarga de repo (clonar GitHub, etc.)
      // Por simplicidad, solo mostramos el flujo
      return res.status(400).json({
        error: 'GitHub URL no implementado en este ejemplo.',
      });
    } else {
      return res.status(400).json({ error: 'Tipo de subida inválido.' });
    }

    const files = await readCodeFiles(folderPath);
    const rawText = await generateReport(files);

    // Guardar proyecto en MongoDB
    const project = new Project({
      name: 'Proyecto de prueba',
      uploadType,
      zipPath: req.file?.path || '',
      repoUrl: '',
      analysisResult: rawText,
      diagrams: [], // puedes parsear Mermaid o imágenes aquí
    });
    await project.save();

    res.json({
      message: 'Análisis completado',
      projectId: project._id,
      report: rawText,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { analyzeProject, upload };