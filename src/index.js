const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const logger = require('./utils/logger');
const schedulerService = require('./services/schedulerService');
const messageService = require('./services/messageService');

const app = express();
const PORT = 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Smart Automation Assistant API',
    status: 'running'
  });
});

app.post('/api/templates', (req, res) => {
  try {
    const template = schedulerService.createTemplate(req.body);
    res.status(201).json({
      success: true,
      data: template
    });
  } catch (error) {
    logger.error(`Error creating template: ${error.message}`);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/templates', (req, res) => {
  try {
    const templates = schedulerService.getAllTemplates();
    res.json({
      success: true,
      data: templates,
      count: templates.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/schedules', async (req, res) => {
  try {
    const schedule = await schedulerService.scheduleAutomation(req.body);
    res.status(201).json({
      success: true,
      data: schedule
    });
  } catch (error) {
    logger.error(`Error scheduling automation: ${error.message}`);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/schedules', (req, res) => {
  try {
    const schedules = schedulerService.getAllSchedules();
    res.json({
      success: true,
      data: schedules,
      count: schedules.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/stats', (req, res) => {
  try {
    const stats = schedulerService.getStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/messages', (req, res) => {
  try {
    const messages = messageService.getMessageHistory();
    res.json({
      success: true,
      data: messages,
      count: messages.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
  console.log(`Server running on http://localhost:${PORT}`);
});
