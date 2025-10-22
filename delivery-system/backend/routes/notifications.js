// backend/routes/notifications.js
const express = require('express');
const router = express.Router();
const { sendSms } = require('../utils/sms');

// simple route to test SMS sending
router.post('/sms', async (req, res) => {
  try {
    const { to, message } = req.body;
    const resp = await sendSms(to, message);
    res.json({ success: true, resp });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
