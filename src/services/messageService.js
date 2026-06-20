const nodemailer = require('nodemailer');
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');

class MessageService {
  constructor() {
    this.messageHistory = [];
    this.isMockEmail = true;
  }

  async sendEmail(recipientEmail, subject, htmlContent) {
    const messageId = uuidv4();
    
    try {
      const record = {
        id: messageId,
        type: 'email',
        recipient: recipientEmail,
        subject,
        provider: 'mock_nodemailer',
        status: 'sent',
        sentAt: new Date(),
        isMock: true,
      };

      this.messageHistory.push(record);
      logger.info(`Email sent to ${recipientEmail}`);
      return record;
    } catch (error) {
      logger.error(`Error sending email: ${error.message}`);
      throw error;
    }
  }

  async sendWhatsApp(recipientPhone, message) {
    const messageId = uuidv4();
    
    try {
      const record = {
        id: messageId,
        type: 'whatsapp',
        recipient: recipientPhone,
        message,
        provider: 'mock_twilio',
        status: 'sent',
        sentAt: new Date(),
        isMock: true,
      };

      this.messageHistory.push(record);
      logger.info(`WhatsApp sent to ${recipientPhone}`);
      return record;
    } catch (error) {
      logger.error(`Error sending WhatsApp: ${error.message}`);
      throw error;
    }
  }

  getMessageHistory(filter = {}) {
    let history = this.messageHistory;

    if (filter.type) {
      history = history.filter((m) => m.type === filter.type);
    }

    if (filter.status) {
      history = history.filter((m) => m.status === filter.status);
    }

    return history;
  }

  getMessageStats() {
    return {
      total: this.messageHistory.length,
      email: this.messageHistory.filter((m) => m.type === 'email').length,
      whatsapp: this.messageHistory.filter((m) => m.type === 'whatsapp').length,
      sent: this.messageHistory.filter((m) => m.status === 'sent').length,
    };
  }
}

module.exports = new MessageService();
