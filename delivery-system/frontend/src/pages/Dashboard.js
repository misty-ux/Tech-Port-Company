// frontend/src/pages/Dashboard.js
import React, { useEffect, useState } from 'react';
import api from '../api';
import { Link, useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await api.get('/orders');
        setOrders(res.data.orders || []);
      } catch (err) {
        console.error('Error fetching orders', err);
        alert('Error fetching orders. Check console for details.');
      }
    }

    fetchOrders();
  }, []);

  const handleDelete = async (id) => {
    const ok = window.confirm('Are you sure you want to permanently delete this order? This cannot be undone.');
    if (!ok) return;
    try {
      await api.delete(`/orders/${id}`);
      setOrders(prev => prev.filter(o => o._id !== id));
      alert('Order deleted');
    } catch (err) {
      console.error('Delete error', err);
      alert('Delete failed: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleEdit = (id) => {
    navigate(`/orders/${id}/edit`);
  };

  return (
    <div className="app-container">
      <div className="card">
        <h3 className="dashboard-title">Orders</h3>
        <div className="dashboard-links">
          <Link to="/create" className="dashboard-link btn btn-success mb-3">
            Create Order
          </Link>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Tracking</th>
              <th>Recipient</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o._id}>
                <td>{o.trackingCode}</td>
                <td>{o.recipient?.name} ({o.recipient?.phone})</td>
                <td>{o.status}</td>
                <td>
                  <Link to={`/orders/${o._id}`} className="btn btn-sm btn-primary me-2">View</Link>
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(o._id)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(o._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan="4" className="text-center">No orders yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
