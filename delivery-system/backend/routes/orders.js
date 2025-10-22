// backend/routes/orders.js
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const shortid = require('shortid');
const auth = require('../middlewares/auth');
const { sendSms } = require('../utils/sms');
const { lipaNaMpesaSTKPush } = require('../utils/daraja');
const upload = require('../utils/upload');

// Create order (admin)
router.post('/', auth, async (req, res) => {
  try {
    const data = req.body;
    const trackingCode = `DLV-${shortid.generate()}`;
    const order = await Order.create({ ...data, trackingCode });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// List orders (admin)
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get single order by id (admin) - useful for edit page
router.get('/id/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public tracking (by trackingCode) - no auth
router.get('/:trackingCode', async (req, res) => {
  try {
    const order = await Order.findOne({ trackingCode: req.params.trackingCode }).lean();
    if (!order) return res.status(404).json({ error: 'Not found' });
    // return minimal info for public
    res.json({
      trackingCode: order.trackingCode,
      status: order.status,
      pickupLocation: order.pickupLocation,
      pickupWindow: order.pickupWindow,
      paymentStatus: order.payment.status
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark as ready for pickup (admin) - sends SMS; optionally triggers STK Push when promptPayment true
router.post('/:id/mark-ready', auth, async (req, res) => {
  try {
    const { promptPayment } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    order.status = 'ready_for_pickup';
    await order.save();

    // Send SMS informing customer
    const msg = `Your package (${order.trackingCode}) is ready at ${order.pickupLocation}. Pickup within ${order.pickupWindow}. If you haven't paid, please use the payment prompt sent to your phone.`;
    await sendSms(order.recipient.phone, msg);

    // Optionally trigger STK Push if requested and method mpesa
    if (promptPayment && order.payment.method === 'mpesa') {
      const amount = order.declaredValue || 100; // fallback
      const phone = order.recipient.phone; // must be in 2547... format
      // call Daraja STK Push
      const stkResp = await lipaNaMpesaSTKPush(phone, amount, order.trackingCode, 'Payment for package', process.env.CALLBACK_URL);
      console.log('STK push response', stkResp);
    }

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Confirm collection and upload POD image (admin)
router.post('/:id/confirm-collection', auth, upload.single('photo'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    order.status = 'collected';
    order.pod = {
      photoUrl: req.file ? req.file.path : undefined,
      recipientName: req.body.recipientName || '',
      collectedAt: new Date()
    };

    if (req.body.paymentStatus) order.payment.status = req.body.paymentStatus;

    await order.save();
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ------------------------------
   Update order (admin) - PUT /api/orders/:id
   ------------------------------ */
router.put('/:id', auth, async (req, res) => {
  try {
    const update = req.body;
    // Prevent changing trackingCode accidentally
    if (update.trackingCode) delete update.trackingCode;

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ------------------------------
   Delete order (admin) - DELETE /api/orders/:id
   ------------------------------ */
router.delete('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ success: true, message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
