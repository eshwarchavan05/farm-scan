import React, { useEffect, useState } from 'react';
import axios from 'axios';
import BASE_URL from '../api';

// Last few diagnoses from /api/scans; hidden when history isn't available (no MongoDB)
const RecentScans = ({ refreshKey }) => {
  const [scans, setScans] = useState([]);

  useEffect(() => {
    let cancelled = false;
    axios.get(`${BASE_URL}/api/scans?limit=5`, { timeout: 10000 })
      .then(res => { if (!cancelled) setScans(res.data.scans || []); })
      .catch(() => { if (!cancelled) setScans([]); });
    return () => { cancelled = true; };
  }, [refreshKey]);

  if (!scans.length) return null;

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '0 20px 48px' }}>
      <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#14532D', marginBottom: '12px' }}>Recent scans</h3>
      <div style={{ display: 'grid', gap: '8px' }}>
        {scans.map(s => (
          <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', border: '1px solid #DCFCE7', borderRadius: '10px', padding: '10px 14px', fontSize: '13px' }}>
            <span style={{ color: '#14532D', fontWeight: 600 }}>{s.cropType} · {s.healthy ? 'Healthy' : s.disease}</span>
            <span style={{ color: '#6B9E7E' }}>
              {s.confidence != null ? `${Math.round(s.confidence)}% · ` : ''}
              {new Date(s.createdAt).toLocaleDateString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentScans;
