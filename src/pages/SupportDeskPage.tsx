import React, { useEffect, useState } from 'react';
import { CheckCircle, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const SupportDeskPage: React.FC = () => {
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [tickets, setTickets] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/support', { params: { status, search: search || undefined } });
      setTickets(res.data.data.tickets || []);
      setReports(res.data.data.reports || []);
    } catch {
      toast.error('Failed to load CS desk');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const updateTicket = async (id: string, nextStatus: 'resolved' | 'closed') => {
    try {
      await api.patch(`/support/${id}`, { status: nextStatus });
      toast.success(`Ticket ${nextStatus}`);
      load();
    } catch {
      toast.error('Failed to update ticket');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">CS — Customer Support Desk</h1>
          <p className="page-subtitle">Handle user support tickets and room reports</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <select className="select" style={{ maxWidth: 160 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Tickets</option>
          <option value="open">Open</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search ticket subject or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-primary" onClick={load}><Search size={15} /> Search</button>
      </div>

      <div className="table-wrap" style={{ marginBottom: 20 }}>
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Phone</th>
              <th>Subject</th>
              <th>Description</th>
              <th>Status</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
            ) : tickets.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No support tickets</td></tr>
            ) : (
              tickets.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontWeight: 600 }}>{t.user?.name || 'User'}</td>
                  <td>{t.user?.phone || '-'}</td>
                  <td>{t.subject}</td>
                  <td style={{ maxWidth: 280, whiteSpace: 'normal' }}>{t.description}</td>
                  <td>
                    <span className={`badge ${t.status === 'open' ? 'badge-amber' : 'badge-green'}`}>{t.status}</span>
                  </td>
                  <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td>
                    {t.status === 'open' && (
                      <button className="btn btn-success btn-sm" onClick={() => updateTicket(t.id, 'resolved')}>
                        <CheckCircle size={13} /> Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Recent Room Reports</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reporter</th>
                <th>Room</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {reports.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 20, color: 'var(--text-secondary)' }}>No room reports</td></tr>
              ) : (
                reports.map((r) => (
                  <tr key={r.id}>
                    <td>{r.reporter?.name || '-'}</td>
                    <td>{r.room?.title || '-'}</td>
                    <td>{r.reason}</td>
                    <td><span className="badge badge-amber">{r.status}</span></td>
                    <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
