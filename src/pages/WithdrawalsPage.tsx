import React, { useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const WithdrawalsPage: React.FC = () => {
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [totals, setTotals] = useState({ pending: 0, approved: 0 });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/withdrawals', { params: { status, search: search || undefined } });
      setItems(res.data.data.items || []);
      setTotals({
        pending: res.data.data.totalPendingAmount || 0,
        approved: res.data.data.totalApprovedAmount || 0,
      });
    } catch {
      toast.error('Failed to load team withdrawals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Team Withdrawals Tracker</h1>
          <p className="page-subtitle">Read-only view of hosts/users in your team making withdrawals</p>
        </div>
        <button className="btn btn-outline" onClick={load}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="stat-grid" style={{ marginBottom: 16 }}>
        <div className="pastel-card pastel-amber">
          <div>
            <div className="pastel-label">Team Pending Withdrawal</div>
            <div className="pastel-value">{totals.pending}</div>
          </div>
        </div>
        <div className="pastel-card pastel-mint">
          <div>
            <div className="pastel-label">Team Approved Withdrawal</div>
            <div className="pastel-value">{totals.approved}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <select className="select" style={{ maxWidth: 160 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search user name, Magic ID, Agency, BD..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-primary" onClick={load}>
          <Search size={15} /> Search
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Sr</th>
              <th>User Name</th>
              <th>Magic ID</th>
              <th>Country</th>
              <th>Agency</th>
              <th>BD Name</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No withdrawal requests found</td></tr>
            ) : (
              items.map((w, idx) => (
                <tr key={w.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <div className="avatar-chip">
                      <span className="avatar-dot">{(w.userName || 'U').slice(0, 1).toUpperCase()}</span>
                      <span>{w.userName}</span>
                    </div>
                  </td>
                  <td><span className="id-chip">{w.magicId}</span></td>
                  <td>{w.country}</td>
                  <td>{w.agencyName} <span className="id-chip">{w.agencyCode}</span></td>
                  <td>{w.bdName}</td>
                  <td style={{ fontWeight: 800, color: 'var(--accent)' }}>{w.amount}</td>
                  <td>
                    <span
                      className={`badge ${
                        w.status === 'approved' ? 'badge-green' : w.status === 'rejected' ? 'badge-red' : 'badge-amber'
                      }`}
                    >
                      {w.status}
                    </span>
                  </td>
                  <td>{new Date(w.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
