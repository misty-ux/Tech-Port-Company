// backend/models/Order.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const podSchema = new Schema({
  photoUrl: String,
  recipientName: String,
  collectedAt: Date
}, { _id: false });

const paymentSchema = new Schema({
  method: { type: String, enum: ['mpesa','card','cod'], default: 'mpesa' },
  status: { type: String, enum: ['pending','paid','failed'], default: 'pending' },
  transactionId: String
}, { _id: false });

const orderSchema = new Schema({
  trackingCode: { type: String, unique: true },
  sender: { name: String, phone: String, address: String },
  recipient: { name: String, phone: String, address: String },
  itemDescription: String,
  declaredValue: Number,
  status: { type: String, enum: ['created','in_transit','ready_for_pickup','collected','failed'], default: 'created' },
  pickupLocation: String,
  pickupWindow: String,
  pod: podSchema,
  payment: paymentSchema
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
