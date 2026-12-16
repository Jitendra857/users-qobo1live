import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  RefreshCw,
  Search,
  Wallet,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const WithdrawalsPage: React.FC = () => {
  const [status, setStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [partyType, setPartyType] = useState<'all' | 'host' | 'agency'>('all');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalCount: 0,
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
    pendingAmount: 0,
    approvedAmount: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadWithdrawals = async (nextStatus = status, nextParty = partyType, query = search) => {
    setLoading(true);
    try {
      const res = await api.get('/withdrawals', {
        params: {
          status: nextStatus,
          partyType: nextParty,
          search: query.trim() || undefined,
        },
      });
      const payload = res.data.data || {};
      setItems(payload.items || []);
      if (payload.stats) setStats(payload.stats);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load withdrawals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWithdrawals(status, partyType, search);
  }, [status, partyType]);

  const exportCsv = () => {
    const headers = [
      'Sr', 'Account Name', 'Magic ID', 'Account Type', 'Agency Name', 'Agency Code',
      'Amount', 'Method', 'Account Ref', 'Status', 'Note', 'Requested Date',
    ];
    const rows = items.map((w, idx) => [
      idx + 1,
      `"${(w.userName || '').replace(/"/g, '""')}"`,
      w.magicId,
      w.accountType,
      `"${(w.agencyName || '').replace(/"/g, '""')}"`,
      w.agencyCode,
      w.amount,
      `"${(w.method || '').replace(/"/g, '""')}"`,
      `"${(w.accountRef || '-').replace(/"/g, '""')}"`,
      w.status,
      `"${(w.adminNote || '-').replace(/"/g, '""')}"`,
      new Date(w.createdAt).toLocaleDateString('en-GB'),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `withdrawals_${status}_${partyType}.csv`;
    a.click();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Withdrawals &amp; Payout History</h1>
          <p className="page-subtitle">
            Track pending withdrawal requests and approved/rejected payout history for scoped Hosts &amp; Agencies
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-sm" onClick={exportCsv} disabled={items.length === 0}>
            <Download size={14} /> Export CSV
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => loadWithdrawals(status, partyType, search)} disabled={loading}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="listing-kpi-strip">
        <div className={`listing-kpi-card clickable ${status === 'all' ? 'active-ring' : ''}`} onClick={() => setStatus('all')}>
          <div>
            <div className="listing-kpi-label">Total Requests</div>
            <div className="listing-kpi-val">{stats.totalCount}</div>
            <div className="listing-kpi-sub">All host &amp; agency payouts</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Wallet size={19} />
          </div>
        </div>

        <div className={`listing-kpi-card clickable ${status === 'pending' ? 'active-ring' : ''}`} onClick={() => setStatus('pending')}>
          <div>
            <div className="listing-kpi-label">Pending Requests</div>
            <div className="listing-kpi-val" style={{ color: '#d97706' }}>{stats.pendingCount}</div>
            <div className="listing-kpi-sub">{stats.pendingAmount.toLocaleString()} Beans/Amt</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fef3c7', color: '#b45309' }}>
            <Clock size={19} />
          </div>
        </div>

        <div className={`listing-kpi-card clickable ${status === 'approved' ? 'active-ring' : ''}`} onClick={() => setStatus('approved')}>
          <div>
            <div className="listing-kpi-label">Approved History</div>
            <div className="listing-kpi-val" style={{ color: '#16a34a' }}>{stats.approvedCount}</div>
            <div className="listing-kpi-sub">{stats.approvedAmount.toLocaleString()} Paid/Approved</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#dcfce7', color: '#15803d' }}>
            <CheckCircle2 size={19} />
          </div>
        </div>

        <div className={`listing-kpi-card clickable ${status === 'rejected' ? 'active-ring' : ''}`} onClick={() => setStatus('rejected')}>
          <div>
            <div className="listing-kpi-label">Rejected History</div>
            <div className="listing-kpi-val" style={{ color: '#dc2626' }}>{stats.rejectedCount}</div>
            <div className="listing-kpi-sub">Declined / Refunded</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fee2e2', color: '#b91c1c' }}>
            <XCircle size={19} />
          </div>
        </div>
      </div>

      {/* Unified Table Surface */}
      <div className="data-surface">
        <div className="data-toolbar" style={{ gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <div className="segmented-tabs">
              {(
                [
                  { key: 'all', label: 'All', count: stats.totalCount },
                  { key: 'pending', label: 'Pending', count: stats.pendingCount },
                  { key: 'approved', label: 'Approved', count: stats.approvedCount },
                  { key: 'rejected', label: 'Rejected', count: stats.rejectedCount },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`segmented-tab ${status === t.key ? 'active' : ''}`}
                  onClick={() => setStatus(t.key)}
                >
                  {t.label}
                  <span className="tab-count">{t.count}</span>
                </button>
              ))}
            </div>

            <div className="segmented-tabs">
              {(
                [
                  { key: 'all', label: 'Hosts & Agencies' },
                  { key: 'host', label: 'Hosts Only' },
                  { key: 'agency', label: 'Agencies Only' },
                ] as const
              ).map((p) => (
                <button
                  key={p.key}
                  type="button"
                  className={`segmented-tab ${partyType === p.key ? 'active' : ''}`}
                  onClick={() => setPartyType(p.key)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadWithdrawals(status, partyType, search);
            }}
            style={{ display: 'flex', gap: 8, flex: '1 1 250px', maxWidth: 380 }}
          >
            <div className="search-input-wrap">
              <Search size={15} className="search-input-icon" />
              <input
                className="input"
                placeholder="Search name, Magic ID, agency, method..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">Search</button>
          </form>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Account</th>
                <th>Role Type</th>
                <th>Agency</th>
                <th>Amount</th>
                <th>Payout Method</th>
                <th>Status</th>
                <th>Note / Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 36, color: 'var(--text-secondary)' }}>
                    Loading withdrawals...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: 0 }}>
                    <div className="empty-state">
                      <div className="empty-icon-ring"><Wallet size={22} /></div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>No withdrawal records found</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        Host and Agency withdrawal requests &amp; payout history will appear here.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((w, idx) => (
                  <tr key={w.id}>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                    <td>
                      <div className="avatar-chip">
                        <span className="avatar-dot">{(w.userName || 'U').slice(0, 1).toUpperCase()}</span>
                        <div>
                          <div style={{ fontWeight: 700 }}>{w.userName}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{w.magicId}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${w.accountType === 'Agency' ? 'badge-indigo' : 'badge-amber'}`}>
                        {w.accountType}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{w.agencyName}</div>
                      <span className="id-chip">{w.agencyCode}</span>
                    </td>
                    <td style={{ fontWeight: 800, color: 'var(--accent)' }}>{Number(w.amount || 0).toLocaleString()}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{w.method}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{w.accountRef}</div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          w.status === 'approved' || w.status === 'completed'
                            ? 'badge-green'
                            : w.status === 'rejected' || w.status === 'failed'
                            ? 'badge-red'
                            : 'badge-amber'
                        }`}
                      >
                        {w.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: 12.5 }}>{new Date(w.createdAt).toLocaleDateString('en-GB')}</div>
                      {w.adminNote && (
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', whiteSpace: 'normal', maxWidth: 200 }}>
                          {w.adminNote}
                        </div>
                      )}
                    </td>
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
