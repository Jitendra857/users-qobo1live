import React, { useEffect, useState } from 'react';
import { Download, RotateCcw, Search } from 'lucide-react';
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
      'Agency Code', 'BD Name', 'BDM Name', 'Time (HH:MM:SS)', 'Days', 'Beans',
    ];
    const rows = items.map((r) => [
      r.sr,
      new Date(r.joinDate).toLocaleDateString(),
      r.magicId,
      `"${(r.name || '').replace(/"/g, '""')}"`,
      r.country,
      `"${(r.agencyName || '').replace(/"/g, '""')}"`,
      r.agencyCode,
      `"${(r.bdName || '').replace(/"/g, '""')}"`,
      `"${(r.bdmName || '').replace(/"/g, '""')}"`,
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">Host performance, agency, BD, BDM &amp; beans report</p>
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
          <button className="btn btn-outline" onClick={exportCsv}>
            <Download size={15} /> Export
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Sr</th>
              <th>Join Date</th>
              <th>Magic ID</th>
              <th>Name</th>
              <th>Country</th>
              <th>Agency Name</th>
              <th>Agency Code</th>
              <th>BD Name</th>
              <th>BDM Name</th>
              <th>Time (HH:MM:SS)</th>
              <th>Days</th>
              <th>Beans</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={12} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={12} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No live records found</td></tr>
            ) : (
              items.map((r) => (
                <tr key={r.hostId}>
                  <td>{r.sr}</td>
                  <td>{new Date(r.joinDate).toLocaleDateString('en-GB')}</td>
                  <td><span className="id-chip">{r.magicId}</span></td>
                  <td>
                    <div className="avatar-chip">
                      <span className="avatar-dot">{(r.name || 'H').slice(0, 1).toUpperCase()}</span>
                      <span>{r.name}</span>
                    </div>
                  </td>
                  <td>{r.country}</td>
                  <td>{r.agencyName}</td>
                  <td><span className="id-chip">{r.agencyCode}</span></td>
                  <td>{r.bdName}</td>
                  <td>{r.bdmName}</td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{r.timeFormatted}</td>
                  <td>{r.days}</td>
                  <td style={{ fontWeight: 800, color: 'var(--accent)' }}>{r.beans}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 13 }}>
        <span style={{ color: 'var(--text-secondary)' }}>
          Showing {items.length} of {total}
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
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
          <span style={{ padding: '6px 8px' }}>Page {page} / {totalPages}</span>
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
  );
};
