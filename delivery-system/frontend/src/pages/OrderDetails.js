// frontend/src/pages/OrderDetails.js
import React, { useEffect, useState } from 'react';
import api from '../api';
import { useParams } from 'react-router-dom';

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [recipientName, setRecipientName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch single order by id using the new endpoint GET /api/orders/id/:id
  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/orders/id/${id}`);
      if (res.data && res.data.order) {
        setOrder(res.data.order);
      } else {
        setOrder(null);
      }
    } catch (err) {
      console.error('Error loading order:', err);
      alert('Could not load order. Check console for details.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const markReady = async () => {
    const ok = window.confirm('Mark this order as READY FOR PICKUP and send SMS + payment prompt?');
    if (!ok) return;
    setSubmitting(true);
    try {
      await api.post(`/orders/${id}/mark-ready`, { promptPayment: true });
      alert('Marked ready. SMS sent and payment prompt triggered (if configured).');
      await fetchOrder();
    } catch (err) {
      console.error('Mark ready error:', err);
      alert('Error marking ready: ' + (err.response?.data?.error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmCollection = async (e) => {
    e.preventDefault();
    if (!recipientName) {
      alert('Please enter recipient name before confirming collection.');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      if (file) formData.append('photo', file);
      formData.append('recipientName', recipientName);
      // Let server decide paymentStatus; if you want to force 'paid' include it
      // formData.append('paymentStatus', 'paid');

      // IMPORTANT: do NOT set the Content-Type header manually; browser will set the correct multipart boundary.
      const res = await api.post(`/orders/${id}/confirm-collection`, formData);
      if (res.data && res.data.order) {
        alert('Collection confirmed successfully.');
        setOrder(res.data.order);
        // clear form
        setFile(null);
        setRecipientName('');
      } else {
        alert('Collection confirmed but no order returned. Refreshing...');
        await fetchOrder();
      }
    } catch (err) {
      console.error('Confirm collection error:', err);
      alert('Error confirming collection: ' + (err.response?.data?.error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading order...</div>;
  if (!order) return <div>Order not found.</div>;

  return (
    <div>
      <h3>Order: {order.trackingCode}</h3>

      <div className="mb-2"><strong>Recipient:</strong> {order.recipient?.name} ({order.recipient?.phone})</div>
      <div className="mb-2"><strong>Status:</strong> {order.status}</div>
      <div className="mb-2"><strong>Pickup:</strong> {order.pickupLocation} - {order.pickupWindow}</div>
      <div className="mb-2"><strong>Payment status:</strong> {order.payment?.status}</div>

      <div className="mb-3">
        <button className="btn btn-warning me-2" onClick={markReady} disabled={submitting}>
          {submitting ? 'Processing...' : 'Mark Ready & Send SMS + STK'}
        </button>
      </div>

      <hr />
      <h5>Confirm Collection (upload photo / sign)</h5>
      <form onSubmit={confirmCollection}>
        <input
          type="text"
          placeholder="Recipient name"
          value={recipientName}
          onChange={e => setRecipientName(e.target.value)}
          className="form-control mb-2"
          required
        />
        <input
          type="file"
          onChange={e => setFile(e.target.files[0])}
          className="form-control mb-2"
          accept="image/*"
        />
        <button className="btn btn-success" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Confirm Collection'}
        </button>
      </form>

      {order.pod?.photoUrl && (
        <div className="mt-4">
          <h6>Proof of Delivery (photo)</h6>
          <img src={order.pod.photoUrl} alt="POD" style={{ maxWidth: '320px', borderRadius: 6 }} />
          <div><strong>Collected by:</strong> {order.pod.recipientName}</div>
          <div><strong>Collected at:</strong> {order.pod.collectedAt ? new Date(order.pod.collectedAt).toLocaleString() : ''}</div>
        </div>
      )}
    </div>
  );
}
