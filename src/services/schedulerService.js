const logger = require('../utils/logger');
const messageService = require('./messageService');
const { v4: uuidv4 } = require('uuid');

class SchedulerService {
  constructor() {
    this.templates = new Map();
    this.schedules = new Map();
  }

  createTemplate(templateData) {
    const {
      name,
      description,
      channels = ['email'],
      subject = '',
      content = '',
      variables = [],
    } = templateData;

    if (!name || !content) {
      throw new Error('Template name and content are required');
    }

    const template = {
      id: uuidv4(),
      name,
      description,
      channels,
      subject,
      content,
      variables,
      createdAt: new Date(),
    };

    this.templates.set(template.id, template);
    logger.info(`Template created: ${name}`);
    return template;
  }

  getTemplate(templateId) {
    return this.templates.get(templateId) || null;
  }

  getAllTemplates() {
    return Array.from(this.templates.values());
  }

  deleteTemplate(templateId) {
    const deleted = this.templates.delete(templateId);
    if (deleted) {
      logger.info(`Template deleted`);
    }
    return deleted;
  }

  async scheduleAutomation(scheduleData) {
    const {
      templateId,
      recipients = [],
      scheduledFor = new Date(),
      maxRetries = 3,
    } = scheduleData;

    const template = this.getTemplate(templateId);
    if (!template) {
      throw new Error(`Template not found: ${templateId}`);
    }

    if (!recipients || recipients.length === 0) {
      throw new Error('At least one recipient is required');
    }

    const scheduleId = uuidv4();
    
    const schedule = {
      id: scheduleId,
      templateId,
      recipients,
      scheduledFor: new Date(scheduledFor),
      maxRetries,
      status: 'scheduled',
      createdAt: new Date(),
    };

    this.schedules.set(scheduleId, schedule);
    logger.info(`Automation scheduled for ${recipients.length} recipients`);

    await this.processSchedule(schedule);

    return schedule;
  }

  async processSchedule(schedule) {
    try {
      const template = this.getTemplate(schedule.templateId);
      
      for (const recipient of schedule.recipients) {
        try {
          const formattedContent = this.formatTemplate(
            template.content,
            recipient
          );

          if (template.channels.includes('email') && recipient.email) {
            await messageService.sendEmail(
              recipient.email,
              template.subject,
              formattedContent
            );
          }

          if (template.channels.includes('whatsapp') && recipient.phone) {
            await messageService.sendWhatsApp(
              recipient.phone,
              formattedContent
            );
          }
        } catch (error) {
          logger.error(`Error sending to recipient: ${error.message}`);
        }
      }

      schedule.status = 'completed';
      schedule.lastRun = new Date();
      logger.info(`Automation completed`);
    } catch (error) {
      logger.error(`Error processing schedule: ${error.message}`);
      throw error;
    }
  }

  formatTemplate(template, variables = {}) {
    let formatted = template;

    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      formatted = formatted.replace(regex, value);
    }

    return formatted;
  }

  getSchedule(scheduleId) {
    return this.schedules.get(scheduleId) || null;
  }

  getAllSchedules() {
    return Array.from(this.schedules.values());
  }

  getStats() {
    const schedules = Array.from(this.schedules.values());

    return {
      templates: this.templates.size,
      totalSchedules: schedules.length,
      messageStats: messageService.getMessageStats(),
    };
  }
}

module.exports = new SchedulerService();
