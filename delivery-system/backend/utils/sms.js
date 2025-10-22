// backend/utils/sms.js
const AfricasTalking = require('africastalking');

const at = AfricasTalking({
  username: process.env.AT_USERNAME,
  apiKey: process.env.AT_API_KEY
});

const sms = at.SMS;

async function sendSms(to, message) {
  try {
    const response = await sms.send({
      to: [to],
      message,
      from: 'TechPortCompany'
    });
    console.log('SMS sent', response);
    return response;
  } catch (err) {
    console.error('SMS error', err);
    throw err;
  }
}

module.exports = { sendSms };
