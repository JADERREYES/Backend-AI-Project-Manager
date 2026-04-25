const express = require('express');
const { analyzeProject, upload } = require('../controllers/analysisController');

const router = express.Router();

router.post('/analyze', upload.single('zipFile'), analyzeProject);

module.exports = router;