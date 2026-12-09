import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, Headphones, HelpCircle, RefreshCw, ShieldCheck, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const CsSupportPage: React.FC = () => {
  const [tab, setTab] = useState<'tickets' | 'reports' | 'withdrawals'>('tickets');
  const [tickets, setTickets] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [tRes, rRes, wRes] = await Promise.all([
        api.get('/cs/help-tickets', { params: { status: 'all' } }),
        api.get('/support/reports', { params: { status: 'all' } }),
        api.get('/cs/withdrawals', { params: { status: 'all' } }),
      ]);
      setTickets(tRes.data.data || []);
      setReports(rRes.data.data || []);
      setWithdrawals(wRes.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load CS Help Desk');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleResolveTicket = async (id: string) => {
    try {
      await api.post(`/cs/help-tickets/${id}/resolve`);
      toast.success('Help ticket resolved & user account reactivated!');
      loadAll();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to resolve help ticket');
    }
  };

  const handleResolveReport = async (id: string) => {
    try {
      await api.post(`/support/reports/${id}/resolve`);
      toast.success('Report resolved');
      loadAll();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to resolve report');
    }
  };

  const openTickets = tickets.filter((t) => t.status === 'open').length;
  const pendingReports = reports.filter((r) => r.status === 'pending').length;
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">CS Help Desk (Customer Support)</h1>
          <p className="page-subtitle">
            Handle user unban requests, resolve community reports &amp; inspect withdrawal status (read-only)
          </p>
        </div>
        <button className="btn btn-outline" onClick={loadAll} disabled={loading}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* KPI Strip */}
      <div className="listing-kpi-strip">
        <div className={`listing-kpi-card clickable ${tab === 'tickets' ? 'active-ring' : ''}`} onClick={() => setTab('tickets')}>
          <div>
            <div className="listing-kpi-label">Open Help Tickets</div>
            <div className="listing-kpi-val" style={{ color: '#d97706' }}>{openTickets}</div>
            <div className="listing-kpi-sub">Unban &amp; account support</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fef3c7', color: '#b45309' }}>
            <HelpCircle size={19} />
          </div>
        </div>

        <div className={`listing-kpi-card clickable ${tab === 'reports' ? 'active-ring' : ''}`} onClick={() => setTab('reports')}>
          <div>
            <div className="listing-kpi-label">Pending Reports</div>
            <div className="listing-kpi-val" style={{ color: '#dc2626' }}>{pendingReports}</div>
            <div className="listing-kpi-sub">Room violation reports</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fee2e2', color: '#b91c1c' }}>
            <AlertTriangle size={19} />
          </div>
        </div>

        <div className={`listing-kpi-card clickable ${tab === 'withdrawals' ? 'active-ring' : ''}`} onClick={() => setTab('withdrawals')}>
          <div>
            <div className="listing-kpi-label">Pending Withdrawals</div>
            <div className="listing-kpi-val" style={{ color: 'var(--accent)' }}>{pendingWithdrawals}</div>
            <div className="listing-kpi-sub">Read-only payout lookup</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Wallet size={19} />
          </div>
        </div>
      </div>

      <div className="data-surface">
        <div className="data-toolbar">
          <div className="segmented-tabs">
            <button type="button" className={`segmented-tab ${tab === 'tickets' ? 'active' : ''}`} onClick={() => setTab('tickets')}>
              <Headphones size={14} /> Help Tickets <span className="tab-count">{tickets.length}</span>
            </button>
            <button type="button" className={`segmented-tab ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}>
              <AlertTriangle size={14} /> Reports <span className="tab-count">{reports.length}</span>
            </button>
            <button type="button" className={`segmented-tab ${tab === 'withdrawals' ? 'active' : ''}`} onClick={() => setTab('withdrawals')}>
              <Wallet size={14} /> Withdrawals Tracker <span className="tab-count">{withdrawals.length}</span>
            </button>
          </div>
        </div>

        <div className="table-scroll">
          {tab === 'tickets' ? (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Subject</th>
                  <th>Description</th>
                  <th>Account Status</th>
                  <th>Ticket Status</th>
                  <th>CS Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>Loading tickets...</td></tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 0 }}>
                      <div className="empty-state">
                        <div className="empty-icon-ring"><ShieldCheck size={22} /></div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>No support help tickets</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          User account unban appeals &amp; support tickets will appear here.
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  tickets.map((t, idx) => (
                    <tr key={t.id}>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                      <td>
                        <div className="avatar-chip">
                          <span className="avatar-dot">{(t.user?.name || 'U').slice(0, 1).toUpperCase()}</span>
                          <div>
                            <div style={{ fontWeight: 700 }}>{t.user?.name || 'User'}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{t.userId}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700 }}>{t.subject}</td>
                      <td style={{ whiteSpace: 'normal', maxWidth: 280 }}>{t.description}</td>
                      <td>
                        <span className={`badge ${t.user?.status === 'active' ? 'badge-green' : 'badge-red'}`}>
                          {t.user?.status || 'unknown'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${t.status === 'resolved' ? 'badge-green' : 'badge-amber'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td>
                        {t.status !== 'resolved' ? (
                          <button className="btn btn-success btn-sm" onClick={() => handleResolveTicket(t.id)}>
                            <Check size={13} /> Activate &amp; Resolve
                          </button>
                        ) : (
                          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Done</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : tab === 'reports' ? (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Room / Host</th>
                  <th>Reporter</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>Loading reports...</td></tr>
                ) : reports.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 0 }}>
                      <div className="empty-state">
                        <div className="empty-icon-ring"><ShieldCheck size={22} /></div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>No reports found</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  reports.map((rep, idx) => (
                    <tr key={rep.id}>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{rep.room?.title || 'Room'}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Host: {rep.room?.host?.name || '-'}</div>
                      </td>
                      <td>{rep.reporter?.name || rep.reporterId}</td>
                      <td style={{ whiteSpace: 'normal', maxWidth: 280 }}>{rep.reason}</td>
                      <td>
                        <span className={`badge ${rep.status === 'resolved' ? 'badge-green' : 'badge-amber'}`}>
                          {rep.status}
                        </span>
                      </td>
                      <td>{new Date(rep.createdAt).toLocaleDateString('en-GB')}</td>
                      <td>
                        {rep.status !== 'resolved' ? (
                          <button className="btn btn-success btn-sm" onClick={() => handleResolveReport(rep.id)}>
                            <Check size={13} /> Resolve
                          </button>
                        ) : (
                          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Resolved</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>User / Host</th>
                  <th>Agency</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Requested On</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>Loading withdrawals...</td></tr>
                ) : withdrawals.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 0 }}>
                      <div className="empty-state">
                        <div className="empty-icon-ring"><Wallet size={22} /></div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>No withdrawal requests found</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          Scoped host/user withdrawal requests appear here for CS support reference.
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  withdrawals.map((w, idx) => (
                    <tr key={w.id}>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{w.userName}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{w.userId}</div>
                      </td>
                      <td>{w.agencyName} <span className="id-chip">{w.agencyCode}</span></td>
                      <td>{w.method || '-'}</td>
                      <td style={{ fontWeight: 800, color: 'var(--accent)' }}>{Number(w.amount || 0).toLocaleString()}</td>
                      <td>
                        <span
                          className={`badge ${
                            w.status === 'approved' ? 'badge-green' : w.status === 'rejected' ? 'badge-red' : 'badge-amber'
                          }`}
                        >
                          {w.status}
                        </span>
                      </td>
                      <td>{new Date(w.createdAt).toLocaleDateString('en-GB')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
