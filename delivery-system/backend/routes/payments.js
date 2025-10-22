// backend/routes/payments.js
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// Daraja will POST callback JSON to this endpoint
router.post('/mpesa/callback', async (req, res) => {
  try {
    const body = req.body;
    const stkCallback = body?.Body?.stkCallback;
    if (!stkCallback) {
      return res.status(200).json({ result: 'no stk callback' });
    }
    const resultCode = stkCallback.ResultCode;
    const callbackMeta = stkCallback.CallbackMetadata;

    if (resultCode === 0 && callbackMeta) {
      // Extract useful fields
      const items = callbackMeta.Item;
      const mpesaReceipt = items.find(i => i.Name === 'MpesaReceiptNumber')?.Value;
      const amount = items.find(i => i.Name === 'Amount')?.Value;
      const accountRef = items.find(i => i.Name === 'AccountReference')?.Value;

      // Find order by tracking code (accountRef)
      if (accountRef) {
        const order = await Order.findOne({ trackingCode: accountRef });
        if (order) {
          order.payment.status = 'paid';
          order.payment.transactionId = mpesaReceipt || stkCallback.CheckoutRequestID || '';
          await order.save();
        }
      }
    } else {
      console.log('STK push not successful', stkCallback);
    }

    // Respond to Daraja quickly
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (err) {
    console.error('mpesa callback error', err);
    res.status(500).json({ error: 'server error' });
  }
});

module.exports = router;
