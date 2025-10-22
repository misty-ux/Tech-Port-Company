// frontend/src/pages/EditOrder.js
import React, { useEffect, useState } from 'react';
import api from '../api';
import { useParams, useNavigate } from 'react-router-dom';

export default function EditOrder(){
  const { id } = useParams();
  const nav = useNavigate();

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    senderName:'', senderPhone:'', senderAddress:'',
    recipientName:'', recipientPhone:'', recipientAddress:'',
    itemDescription:'', declaredValue:0, pickupLocation:'', pickupWindow:''
  });

  useEffect(()=> {
    async function load(){
      try {
        const res = await api.get(`/orders/id/${id}`);
        const order = res.data.order;
        setForm({
          senderName: order.sender?.name || '',
          senderPhone: order.sender?.phone || '',
          senderAddress: order.sender?.address || '',
          recipientName: order.recipient?.name || '',
          recipientPhone: order.recipient?.phone || '',
          recipientAddress: order.recipient?.address || '',
          itemDescription: order.itemDescription || '',
          declaredValue: order.declaredValue || 0,
          pickupLocation: order.pickupLocation || '',
          pickupWindow: order.pickupWindow || ''
        });
      } catch (err) {
        console.error('Could not load order', err);
        alert('Could not load order: ' + (err.response?.data?.error || err.message));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleChange = (e) => setForm({...form, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        sender: { name: form.senderName, phone: form.senderPhone, address: form.senderAddress },
        recipient: { name: form.recipientName, phone: form.recipientPhone, address: form.recipientAddress },
        itemDescription: form.itemDescription,
        declaredValue: Number(form.declaredValue),
        pickupLocation: form.pickupLocation,
        pickupWindow: form.pickupWindow
      };
      await api.put(`/orders/${id}`, payload);
      alert('Order updated');
      nav('/dashboard');
    } catch (err) {
      console.error('Update failed', err);
      alert('Update failed: ' + (err.response?.data?.error || err.message));
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h3>Edit Order</h3>
      <form onSubmit={handleSubmit}>
        <h5>Sender</h5>
        <input name="senderName" value={form.senderName} onChange={handleChange} placeholder="Sender name" className="form-control mb-2" />
        <input name="senderPhone" value={form.senderPhone} onChange={handleChange} placeholder="Sender phone (2547...)" className="form-control mb-2" />
        <input name="senderAddress" value={form.senderAddress} onChange={handleChange} placeholder="Sender address" className="form-control mb-2" />

        <h5>Recipient</h5>
        <input name="recipientName" value={form.recipientName} onChange={handleChange} placeholder="Recipient name" className="form-control mb-2" />
        <input name="recipientPhone" value={form.recipientPhone} onChange={handleChange} placeholder="Recipient phone (2547...)" className="form-control mb-2" />
        <input name="recipientAddress" value={form.recipientAddress} onChange={handleChange} placeholder="Recipient address" className="form-control mb-2" />

        <h5>Package</h5>
        <input name="itemDescription" value={form.itemDescription} onChange={handleChange} placeholder="Item description" className="form-control mb-2" />
        <input name="declaredValue" value={form.declaredValue} onChange={handleChange} placeholder="Declared value" type="number" className="form-control mb-2" />
        <input name="pickupLocation" value={form.pickupLocation} onChange={handleChange} placeholder="Pickup location" className="form-control mb-2" />
        <input name="pickupWindow" value={form.pickupWindow} onChange={handleChange} placeholder="Pickup window" className="form-control mb-2" />

        <button className="btn btn-primary">Save Changes</button>
      </form>
    </div>
  );
}
