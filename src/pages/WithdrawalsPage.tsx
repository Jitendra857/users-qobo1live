import React, { useEffect, useState } from 'react';
import { Check, RefreshCw, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const WithdrawalsPage: React.FC = () => {
  const { user } = useAuth();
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
      toast.error('Failed to load withdrawals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const handleProcess = async (id: string, nextStatus: 'approved' | 'rejected') => {
    try {
      await api.post(`/withdrawals/${id}/process`, { status: nextStatus });
      toast.success(`Withdrawal ${nextStatus}`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const formatBank = (bankDetails: any) => {
    if (!bankDetails) return '-';
    if (typeof bankDetails === 'string') return bankDetails;
    return Object.entries(bankDetails)
      .slice(0, 3)
      .map(([k, v]) => `${k}: ${v}`)
      .join(' | ');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Withdrawals Tracker (Who Is Withdrawing)</h1>
          <p className="page-subtitle">Live visibility of users/hosts requesting withdrawals with Agency &amp; BD chain</p>
        </div>
        <button className="btn btn-outline" onClick={load}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="stat-grid" style={{ marginBottom: 16 }}>
        <div className="pastel-card pastel-amber">
          <div>
            <div className="pastel-label">Total Pending Withdrawal</div>
            <div className="pastel-value">{totals.pending}</div>
          </div>
        </div>
        <div className="pastel-card pastel-mint">
          <div>
            <div className="pastel-label">Total Approved Withdrawal</div>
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
              <th>Bank / Payout Info</th>
              <th>Status</th>
              <th>Date</th>
              {user?.role === 'super_admin' && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={11} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={11} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No withdrawal requests found</td></tr>
            ) : (
              items.map((w, idx) => (
                <tr key={w.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 700 }}>{w.userName}</td>
                  <td>{w.magicId}</td>
                  <td>{w.country}</td>
                  <td>{w.agencyName} ({w.agencyCode})</td>
                  <td>{w.bdName}</td>
                  <td style={{ fontWeight: 700 }}>{w.amount}</td>
                  <td style={{ maxWidth: 240, whiteSpace: 'normal', fontSize: 12.5 }}>{formatBank(w.bankDetails)}</td>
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
                  {user?.role === 'super_admin' && (
                    <td>
                      {w.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" onClick={() => handleProcess(w.id, 'approved')}>
                            <Check size={13} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleProcess(w.id, 'rejected')}>
                            <X size={13} />
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Done</span>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
