import express from 'express';
import multer from 'multer';
import { analyzeProject, getProjectReport, getAllProjects } from '../controllers/analyzeController.js';

const router = express.Router();
const upload = multer({ 
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/zip' || file.originalname.endsWith('.zip')) {
      cb(null, true);
    } else {
      cb(new Error('Only ZIP files are allowed'), false);
    }
  }
});

router.post('/', upload.single('zipFile'), analyzeProject);
router.get('/:id', getProjectReport);
router.get('/', getAllProjects);

export default router;