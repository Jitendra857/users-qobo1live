import React, { useEffect, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const BroadcastManagementPage: React.FC = () => {
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/broadcasters', { params: { status, search: search || undefined } });
      setItems(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load broadcasters');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const handleProcess = async (id: string, nextStatus: 'approved' | 'rejected') => {
    try {
      await api.post(`/broadcasters/${id}/process`, { status: nextStatus });
      toast.success(`Broadcaster ${nextStatus}`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Broadcast Management</h1>
          <p className="page-subtitle">Approve or reject host/broadcaster applications</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <select className="select" style={{ maxWidth: 180 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search host name, agency code, WhatsApp..."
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
              <th>Host Name</th>
              <th>Agency Code</th>
              <th>Agency Name</th>
              <th>BD Name</th>
              <th>WhatsApp</th>
              <th>Country</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No broadcasters found</td></tr>
            ) : (
              items.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <div className="avatar-chip">
                      <span className="avatar-dot">{(item.hostName || 'H').slice(0, 1).toUpperCase()}</span>
                      <span>{item.hostName}</span>
                    </div>
                  </td>
                  <td><span className="id-chip">{item.agencyCode}</span></td>
                  <td>{item.agencyName}</td>
                  <td>{item.bdName}</td>
                  <td>{item.whatsapp || '-'}</td>
                  <td>{item.country || '-'}</td>
                  <td>
                    <span
                      className={`badge ${
                        item.status === 'approved'
                          ? 'badge-green'
                          : item.status === 'rejected'
                          ? 'badge-red'
                          : 'badge-amber'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td>
                    {item.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleProcess(item.id, 'approved')}>
                          <Check size={13} /> Approve
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleProcess(item.id, 'rejected')}>
                          <X size={13} /> Reject
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Processed</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
