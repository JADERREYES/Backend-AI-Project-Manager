const express = require('express');
const cors = require('cors');

const analysisRoutes = require('./routes/analysisRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', analysisRoutes);

module.exports = app;