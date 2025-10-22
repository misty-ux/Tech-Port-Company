// frontend/src/pages/Track.js
import React, { useState } from 'react';

export default function Track(){
  const [code, setCode] = useState('');
  const [info, setInfo] = useState(null);

  const check = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${process.env.REACT_APP_API_BASE}/orders/${code}`);
      if (!res.ok) { setInfo({ error: 'Not found' }); return; }
      const data = await res.json();
      setInfo(data);
    } catch (err) {
      setInfo({ error: err.message });
    }
  };

  return (
    <div>
      <h3>Track your package</h3>
      <form onSubmit={check}>
        <input value={code} onChange={e=>setCode(e.target.value)} className="form-control mb-2" placeholder="Enter tracking code (e.g., DLV-xxxx)" />
        <button className="btn btn-primary">Check</button>
      </form>

      {info && (
        <div className="mt-3">
          {info.error ? <div className="text-danger">{info.error}</div> : (
            <div>
              <p>Tracking: {info.trackingCode}</p>
              <p>Status: {info.status}</p>
              <p>Pickup Location: {info.pickupLocation}</p>
              <p>Pickup Window: {info.pickupWindow}</p>
              <p>Payment Status: {info.paymentStatus}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
