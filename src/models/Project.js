import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  projectName: {
    type: String,
    required: true
  },
  projectType: {
    type: String,
    enum: ['zip', 'url'],
    required: true
  },
  source: {
    type: String,
    required: true
  },
  report: {
    type: String,
    required: true
  },
  summary: {
    type: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  metadata: {
    fileSize: Number,
    linesOfCode: Number,
    frameworks: [String]
  }
});

export default mongoose.model('Project', projectSchema);