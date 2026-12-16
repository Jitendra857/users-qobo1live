import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Coins,
  Download,
  Percent,
  RefreshCw,
  Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const TransactionsPage: React.FC = () => {
  const { user } = useAuth();
  const isAgency = user?.role === 'agency';

  const [tab, setTab] = useState<'txns' | 'commissions'>('txns');
  const [type, setType] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<any[]>([]);
  const [commissions, setCommissions] = useState<any[]>([]);
  const [canViewCommissions, setCanViewCommissions] = useState(false);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({ totalCount: 0, totalVolume: 0, commissionTotal: 0 });
  const [loading, setLoading] = useState(true);

  const loadTransactions = async (nextPage = page, nextType = type, query = search) => {
    setLoading(true);
    try {
      const res = await api.get('/transactions', {
        params: {
          type: nextType,
          search: query.trim() || undefined,
          page: nextPage,
          limit: 20,
        },
      });
      const payload = res.data.data || {};
      setItems(payload.items || []);
      setCommissions(payload.commissions || []);
      setCanViewCommissions(Boolean(payload.canViewAgencyCommissions));
      setTotal(payload.total || 0);
      if (payload.summary) setSummary(payload.summary);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    loadTransactions(1, type, search);
  }, [type]);

  const totalPages = Math.max(1, Math.ceil(total / 20));

  const exportCsv = () => {
    const headers = [
      'Transaction ID', 'Type', 'Party', 'Sender', 'Receiver', 'Agency Name', 'Agency Code',
      'Amount', 'Status', 'Date',
    ];
    const rows = items.map((t) => [
      t.id,
      t.type,
      t.partyType,
      `"${(t.senderName || '').replace(/"/g, '""')}"`,
      `"${(t.receiverName || '').replace(/"/g, '""')}"`,
      `"${(t.agencyName || '').replace(/"/g, '""')}"`,
      t.agencyCode,
      t.amount,
      t.status,
      new Date(t.createdAt).toLocaleString('en-GB'),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `transactions_${type}.csv`;
    a.click();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {isAgency ? 'Host Transactions' : 'Transactions & Commission Ledger'}
          </h1>
          <p className="page-subtitle">
            {isAgency
              ? `Transaction history of Hosts in Agency ${user?.agencyCode || ''}`
              : 'Track all scoped Host & Agency transactions, recharges, gifts, and agency commissions'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-sm" onClick={exportCsv} disabled={items.length === 0}>
            <Download size={14} /> Export CSV
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => loadTransactions(page, type, search)} disabled={loading}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="listing-kpi-strip">
        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">{isAgency ? 'Host Transactions' : 'Total Transactions'}</div>
            <div className="listing-kpi-val">{summary.totalCount}</div>
            <div className="listing-kpi-sub">{isAgency ? 'Only your agency hosts' : 'Scoped team records'}</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <ArrowLeftRight size={19} />
          </div>
        </div>

        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">Transaction Volume</div>
            <div className="listing-kpi-val" style={{ color: '#16a34a' }}>
              {summary.totalVolume.toLocaleString()}
            </div>
            <div className="listing-kpi-sub">Total coins / amount</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#dcfce7', color: '#15803d' }}>
            <Coins size={19} />
          </div>
        </div>

        {canViewCommissions && !isAgency && (
          <div className={`listing-kpi-card clickable ${tab === 'commissions' ? 'active-ring' : ''}`} onClick={() => setTab('commissions')}>
            <div>
              <div className="listing-kpi-label">Agency Commissions</div>
              <div className="listing-kpi-val" style={{ color: 'var(--accent)' }}>
                {summary.commissionTotal.toLocaleString()}
              </div>
              <div className="listing-kpi-sub">{commissions.length} commission entries</div>
            </div>
            <div className="pastel-icon-pill" style={{ background: '#fef3c7', color: '#b45309' }}>
              <Percent size={19} />
            </div>
          </div>
        )}
      </div>

      <div className="data-surface">
        <div className="data-toolbar" style={{ gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {canViewCommissions && !isAgency && (
              <div className="segmented-tabs">
                <button
                  type="button"
                  className={`segmented-tab ${tab === 'txns' ? 'active' : ''}`}
                  onClick={() => setTab('txns')}
                >
                  <ArrowLeftRight size={14} /> Transactions <span className="tab-count">{total}</span>
                </button>
                <button
                  type="button"
                  className={`segmented-tab ${tab === 'commissions' ? 'active' : ''}`}
                  onClick={() => setTab('commissions')}
                >
                  <Percent size={14} /> Agency Commissions <span className="tab-count">{commissions.length}</span>
                </button>
              </div>
            )}

            {tab === 'txns' && (
              <div className="segmented-tabs">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'GIFT', label: 'Gifts' },
                  { key: 'RECHARGE', label: 'Recharges' },
                  { key: 'TASK_BONUS', label: 'Rewards' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`segmented-tab ${type === f.key ? 'active' : ''}`}
                    onClick={() => setType(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {tab === 'txns' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPage(1);
                loadTransactions(1, type, search);
              }}
              style={{ display: 'flex', gap: 8, flex: '1 1 250px', maxWidth: 380 }}
            >
              <div className="search-input-wrap">
                <Search size={15} className="search-input-icon" />
                <input
                  className="input"
                  placeholder="Search ID, sender, receiver, agency..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">Search</button>
            </form>
          )}
        </div>

        <div className="table-scroll">
          {tab === 'txns' ? (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Transaction ID</th>
                  <th>Type</th>
                  {!isAgency && <th>Party</th>}
                  <th>Sender</th>
                  <th>Receiver</th>
                  <th>Agency</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={isAgency ? 9 : 10} style={{ textAlign: 'center', padding: 36, color: 'var(--text-secondary)' }}>
                      Loading transactions...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={isAgency ? 9 : 10} style={{ padding: 0 }}>
                      <div className="empty-state">
                        <div className="empty-icon-ring"><ArrowLeftRight size={22} /></div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>No transactions found</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          {isAgency
                            ? 'Host gift, call, and recharge transactions will appear here.'
                            : 'Scoped Host & Agency transaction records will appear here.'}
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  items.map((t, idx) => (
                    <tr key={t.id}>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{(page - 1) * 20 + idx + 1}</td>
                      <td>
                        <span className="id-chip">{t.id.slice(0, 12)}...</span>
                        {t.orderId && (
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                            Order: {t.orderId}
                          </div>
                        )}
                      </td>
                      <td><span className="badge badge-indigo">{t.type}</span></td>
                      {!isAgency && (
                        <td>
                          <span className={`badge ${t.partyType === 'Agency' ? 'badge-indigo' : 'badge-amber'}`}>
                            {t.partyType}
                          </span>
                        </td>
                      )}
                      <td style={{ fontWeight: 600 }}>{t.senderName}</td>
                      <td style={{ fontWeight: 600 }}>{t.receiverName}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{t.agencyName}</div>
                        <span className="id-chip">{t.agencyCode}</span>
                      </td>
                      <td style={{ fontWeight: 800, color: t.direction === 'Credit' ? '#16a34a' : 'var(--accent)' }}>
                        {t.direction === 'Credit' ? '+' : ''}{Number(t.amount || 0).toLocaleString()}
                      </td>
                      <td>
                        <span className={`badge ${String(t.status).toUpperCase() === 'COMPLETED' ? 'badge-green' : 'badge-amber'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5 }}>{new Date(t.createdAt).toLocaleString('en-GB')}</td>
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
                  <th>Agency</th>
                  <th>Host</th>
                  <th>Txn Type</th>
                  <th>Txn Amount</th>
                  <th>Commission Earned</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {commissions.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ padding: 0 }}>
                      <div className="empty-state">
                        <div className="empty-icon-ring"><Percent size={22} /></div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>No agency commissions recorded yet</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  commissions.map((c, idx) => (
                    <tr key={c.id}>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{c.agencyName}</div>
                        <span className="id-chip">{c.agencyCode}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{c.hostName}</td>
                      <td><span className="badge badge-indigo">{c.txnType}</span></td>
                      <td>{Number(c.txnAmount || 0).toLocaleString()}</td>
                      <td style={{ fontWeight: 800, color: '#16a34a' }}>
                        +{Number(c.commissionAmount || 0).toLocaleString()}
                      </td>
                      <td>
                        <span className={`badge ${String(c.status).toUpperCase() === 'PAID' ? 'badge-green' : 'badge-amber'}`}>
                          {c.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5 }}>{new Date(c.createdAt).toLocaleString('en-GB')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {tab === 'txns' && (
          <div className="pagination-bar">
            <span style={{ color: 'var(--text-secondary)' }}>
              Showing <strong>{items.length}</strong> of <strong>{total}</strong> transactions
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => {
                  const p = page - 1;
                  setPage(p);
                  loadTransactions(p, type, search);
                }}
              >
                Prev
              </button>
              <span style={{ padding: '4px 10px', fontWeight: 600 }}>Page {page} / {totalPages}</span>
              <button
                className="btn btn-outline btn-sm"
                disabled={page >= totalPages}
                onClick={() => {
                  const p = page + 1;
                  setPage(p);
                  loadTransactions(p, type, search);
                }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
