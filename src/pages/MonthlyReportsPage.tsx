import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const MonthlyReportsPage: React.FC = () => {
  const [year, setYear] = useState(new Date().getFullYear());
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async (targetYear = year) => {
    setLoading(true);
    try {
      const res = await api.get('/reports/monthly', { params: { year: targetYear } });
      setRows(res.data.data || []);
    } catch {
      toast.error('Failed to load monthly reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(year);
  }, [year]);

  const exportCsv = () => {
    const csv = [
      'Sr,Month,New Talent,Active Talent,Total Talent,Live Duration',
      ...rows.map((r) => `${r.sr},"${r.month}",${r.newTalent},${r.activeTalent},${r.totalTalent},"${r.liveDuration}"`),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `monthly_report_${year}.csv`;
    a.click();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Monthly Reports</h1>
          <p className="page-subtitle">Monthly new talent, active talent, total talent &amp; live duration</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <select className="select" value={year} onChange={(e) => setYear(Number(e.target.value))}>
            <option value={2026}>2026</option>
            <option value={2025}>2025</option>
            <option value={2024}>2024</option>
          </select>
          <button className="btn btn-outline" onClick={exportCsv}>
            <Download size={15} /> Export
          </button>
        </div>
      </div>

      <div className="data-surface">
        <div className="data-toolbar">
          <div style={{ fontWeight: 700, fontSize: 14 }}>Monthly Breakdown — {year}</div>
          <span className="badge badge-indigo">{rows.length} Months</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Sr</th>
                <th>Month</th>
                <th>New Talent</th>
                <th>Active Talent</th>
                <th>Total Talent</th>
                <th>Live Duration</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}>Loading reports...</td></tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.sr}>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{r.sr}</td>
                    <td style={{ fontWeight: 700 }}>{r.month}</td>
                    <td>{r.newTalent}</td>
                    <td>{r.activeTalent}</td>
                    <td style={{ fontWeight: 800, color: 'var(--accent)' }}>{r.totalTalent}</td>
                    <td><span className="id-chip">{r.liveDuration}</span></td>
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
