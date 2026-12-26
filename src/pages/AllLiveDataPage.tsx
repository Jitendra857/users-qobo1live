import React, { useEffect, useState } from 'react';
import { Clock, Coins, Download, RotateCcw, Search, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

interface AllLiveDataPageProps {
  dataType: 'all' | 'video' | 'audio';
  title: string;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const AllLiveDataPage: React.FC<AllLiveDataPageProps> = ({ dataType, title }) => {
  const now = new Date();
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('All');
  const [month, setMonth] = useState<string>('');
  const [year, setYear] = useState<string>(String(now.getFullYear()));
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchData = async (nextPage = page) => {
    setLoading(true);
    try {
      const res = await api.get('/live/all-data', {
        params: {
          dataType,
          search: search || undefined,
          country: country !== 'All' ? country : undefined,
          month: month || undefined,
          year: year || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          page: nextPage,
          limit: 10,
        },
      });
      setItems(res.data.data.items || []);
      setTotal(res.data.data.total || 0);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load live data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchData(1);
  }, [dataType]);

  const handleReset = () => {
    setSearch('');
    setCountry('All');
    setMonth('');
    setYear(String(now.getFullYear()));
    setStartDate('');
    setEndDate('');
    setPage(1);
    setTimeout(() => fetchData(1), 0);
  };

  const exportCsv = () => {
    const headers = [
      'Sr', 'Join Date', 'Magic ID', 'Name', 'Country', 'Agency Name',
      'Agency Code', 'Super Admin', 'Time (HH:MM:SS)', 'Days', 'Beans',
    ];
    const rows = items.map((r) => [
      r.sr,
      new Date(r.joinDate).toLocaleDateString(),
      r.magicId,
      `"${(r.name || '').replace(/"/g, '""')}"`,
      r.country,
      `"${(r.agencyName || '').replace(/"/g, '""')}"`,
      r.agencyCode,
      `"${(r.superAdminName || '-').replace(/"/g, '""')}"`,
      r.timeFormatted,
      r.days,
      r.beans,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title.toLowerCase().replace(/\s+/g, '_')}.csv`;
    a.click();
  };

  const totalPages = Math.max(1, Math.ceil(total / 10));
  const pageBeans = items.reduce((s, r) => s + (Number(r.beans) || 0), 0);
  const pageHours = Math.round((items.reduce((s, r) => s + (Number(r.durationSeconds) || 0), 0) / 3600) * 10) / 10;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">Host performance, agency, BD, BDM &amp; beans report</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={exportCsv} disabled={items.length === 0}>
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="listing-kpi-strip">
        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">Total Hosts</div>
            <div className="listing-kpi-val">{total}</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Users size={18} />
          </div>
        </div>
        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">Page Live Hours</div>
            <div className="listing-kpi-val">{pageHours} hrs</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#e0f2fe', color: '#0369a1' }}>
            <Clock size={18} />
          </div>
        </div>
        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">Page Total Beans</div>
            <div className="listing-kpi-val" style={{ color: 'var(--accent)' }}>{pageBeans.toLocaleString()}</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fef3c7', color: '#b45309' }}>
            <Coins size={18} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="form-grid">
          <div className="field-group">
            <label className="field-label">Search</label>
            <input
              className="input"
              placeholder="Name, Magic ID, Agency, BD..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Country</label>
            <select className="select" value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="All">All Countries</option>
              <option value="India">India</option>
              <option value="Pakistan">Pakistan</option>
              <option value="Bangladesh">Bangladesh</option>
              <option value="UAE">UAE</option>
              <option value="USA">USA</option>
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">Month</label>
            <select className="select" value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="">All Months</option>
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">Year</label>
            <select className="select" value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">Start Date</label>
            <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="field-group">
            <label className="field-label">End Date</label>
            <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
          <button className="btn btn-primary" onClick={() => { setPage(1); fetchData(1); }}>
            <Search size={15} /> Search
          </button>
          <button className="btn btn-outline" onClick={handleReset}>
            <RotateCcw size={15} /> Reset
          </button>
        </div>
      </div>

      <div className="data-surface">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Host</th>
                <th>Country</th>
                <th>Agency</th>
                <th>Bady / Manager</th>
                <th>Join Date</th>
                <th>Live Time</th>
                <th>Days</th>
                <th>Beans</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 36, color: 'var(--text-secondary)' }}>Loading live data...</td></tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ padding: 0 }}>
                    <div className="empty-state">
                      <div className="empty-icon-ring">
                        <Users size={22} />
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>No live records found</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        Try adjusting the date range, month, or search filters above.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((r) => (
                  <tr key={r.hostId}>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{r.sr}</td>
                    <td>
                      <div className="avatar-chip">
                        <span className="avatar-dot">{(r.name || 'H').slice(0, 1).toUpperCase()}</span>
                        <div>
                          <div style={{ fontWeight: 700 }}>{r.name}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                            {r.magicId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{r.country}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.agencyName}</div>
                      <span className="id-chip" style={{ marginTop: 2 }}>{r.agencyCode}</span>
                    </td>
                    <td>
                      <div style={{ fontSize: 12.5 }}>Bady: <strong>{r.badyName || '-'}</strong></div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Added By: {r.superAdminName || '-'}</div>
                    </td>
                    <td>{new Date(r.joinDate).toLocaleDateString('en-GB')}</td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{r.timeFormatted}</td>
                    <td><span className="badge badge-indigo">{r.days}d</span></td>
                    <td style={{ fontWeight: 800, color: 'var(--accent)' }}>{r.beans.toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination-bar">
          <span style={{ color: 'var(--text-secondary)' }}>
            Showing <strong>{items.length}</strong> of <strong>{total}</strong> records
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              className="btn btn-outline btn-sm"
              disabled={page <= 1}
              onClick={() => {
                const p = page - 1;
                setPage(p);
                fetchData(p);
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
                fetchData(p);
              }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
