// frontend/src/pages/CreateOrder.js
import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export default function CreateOrder(){
  const nav = useNavigate();
  const [form, setForm] = useState({
    senderName:'', senderPhone:'', senderAddress:'',
    recipientName:'', recipientPhone:'', recipientAddress:'',
    itemDescription:'', declaredValue:0, pickupLocation:'', pickupWindow:''
  });

  const handleChange = (e) => setForm({...form, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      sender: { name: form.senderName, phone: form.senderPhone, address: form.senderAddress },
      recipient: { name: form.recipientName, phone: form.recipientPhone, address: form.recipientAddress },
      itemDescription: form.itemDescription,
      declaredValue: Number(form.declaredValue),
      pickupLocation: form.pickupLocation,
      pickupWindow: form.pickupWindow,
      payment: { method: 'mpesa' }
    };

    try {
      const res = await api.post('/orders', payload);
      // success toast and redirect
      toast.success('Order created! Tracking: ' + (res.data?.order?.trackingCode || '—'));
      // navigate back to dashboard or home
      nav('/'); // change to '/dashboard' if that's your desired route
    } catch (err) {
      // do NOT remove token here — only show error
      console.error('Create order error', err);
      const msg = err?.response?.data?.error || err?.response?.data?.message || err.message || 'Unknown error';
      toast.error('Error creating order: ' + msg);
    }
  };

  return (
    <div>
      <h3>Create Order</h3>
      <form onSubmit={handleSubmit}>
        <h5>Sender</h5>
        <input name="senderName" placeholder="Sender name" onChange={handleChange} className="form-control mb-2" />
        <input name="senderPhone" placeholder="Sender phone (2547...)" onChange={handleChange} className="form-control mb-2" />
        <input name="senderAddress" placeholder="Sender address" onChange={handleChange} className="form-control mb-2" />

        <h5>Recipient</h5>
        <input name="recipientName" placeholder="Recipient name" onChange={handleChange} className="form-control mb-2" />
        <input name="recipientPhone" placeholder="Recipient phone (2547...)" onChange={handleChange} className="form-control mb-2" />
        <input name="recipientAddress" placeholder="Recipient address" onChange={handleChange} className="form-control mb-2" />

        <h5>Package</h5>
        <input name="itemDescription" placeholder="Item description" onChange={handleChange} className="form-control mb-2" />
        <input name="declaredValue" placeholder="Declared value" onChange={handleChange} className="form-control mb-2" />
        <input name="pickupLocation" placeholder="Pickup location (e.g., Nyeri office)" onChange={handleChange} className="form-control mb-2" />
        <input name="pickupWindow" placeholder="Pickup window (e.g., 9am-5pm)" onChange={handleChange} className="form-control mb-2" />
        <button className="btn btn-primary">Create</button>
      </form>
    </div>
  );
}
