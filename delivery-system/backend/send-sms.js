// send-sms-debug.js
console.log('Starting send-sms-debug.js ...');

try {
  require('dotenv').config();
  console.log('.env loaded (done).');
} catch (e) {
  console.error('Failed loading dotenv:', e);
}

console.log('ENV PREVIEW:');
console.log('AT_USERNAME =', process.env.AT_USERNAME || '(missing)');
console.log('AT_API_KEY   =', process.env.AT_API_KEY ? '(present, length ' + process.env.AT_API_KEY.length + ')' : '(missing)');
console.log('TEST_PHONE   =', process.env.TEST_PHONE || '(missing)');

if (!process.env.AT_API_KEY || !process.env.AT_USERNAME || !process.env.TEST_PHONE) {
  console.error('Missing one or more env vars. Fill .env and re-run. Exiting.');
  process.exit(1);
}

let AfricasTalking;
try {
  AfricasTalking = require('africastalking');
  console.log('africastalking module loaded.');
} catch (e) {
  console.error('Could not require africastalking. Did you npm install it?', e);
  process.exit(1);
}

const at = AfricasTalking({
  apiKey: process.env.AT_API_KEY,
  username: process.env.AT_USERNAME
});

const sms = at.SMS;

(async () => {
  console.log('About to call SMS.send() ...');
  try {
    const response = await sms.send({
      to: [process.env.TEST_PHONE],
      message: "Debug test from send-sms-debug.js"
    });
    console.log('SMS response (raw):', response);
    console.log('Completed SUCCESS.');
    process.exit(0);
  } catch (err) {
    console.error('SMS send FAILED. Full error follows:');
    console.error(err && err.response ? err.response : err);
    process.exit(2);
  }
})();
