import React, { useEffect, useState } from 'react';
import { Check, Copy, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const HiringManagementPage: React.FC = () => {
  const [status, setStatus] = useState('all');
  const [targetRole, setTargetRole] = useState('all');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/hiring', {
        params: { status, targetRole, search: search || undefined },
      });
      setItems(res.data.data || []);
    } catch {
      toast.error('Failed to load hiring requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, targetRole]);

  const processItem = async (id: string, nextStatus: 'approved' | 'rejected') => {
    try {
      await api.post(`/hiring/${id}/process`, { status: nextStatus });
      toast.success(`Application ${nextStatus}`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const copyHiringLink = () => {
    const link = `${window.location.origin}/hiring`;
    navigator.clipboard.writeText(link);
    toast.success('Public hiring link copied!');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users Hiring</h1>
          <p className="page-subtitle">Manage Host, Agency &amp; BD hiring applications</p>
        </div>
        <button className="btn btn-outline" onClick={copyHiringLink}>
          <Copy size={15} /> Copy Public Hiring Link
        </button>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <select className="select" style={{ maxWidth: 160 }} value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
          <option value="all">All Roles</option>
          <option value="host">Host</option>
          <option value="agency">Agency</option>
          <option value="bd">BD</option>
        </select>
        <select className="select" style={{ maxWidth: 160 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search name, Magic ID, phone..."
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
              <th>Applicant</th>
              <th>Role</th>
              <th>Magic ID</th>
              <th>Country</th>
              <th>Phone / WhatsApp</th>
              <th>Agency Code</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No hiring applications yet</td></tr>
            ) : (
              items.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{item.applicantName}</td>
                  <td><span className="badge badge-indigo">{item.targetRole}</span></td>
                  <td>{item.magicId || '-'}</td>
                  <td>{item.country || '-'}</td>
                  <td>{item.whatsapp || item.phone || '-'}</td>
                  <td>{item.agencyCode || '-'}</td>
                  <td>
                    <span
                      className={`badge ${
                        item.status === 'approved' ? 'badge-green' : item.status === 'rejected' ? 'badge-red' : 'badge-amber'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td>
                    {item.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-success btn-sm" onClick={() => processItem(item.id, 'approved')}>
                          <Check size={13} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => processItem(item.id, 'rejected')}>
                          <X size={13} />
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{item.reviewedBy || 'Done'}</span>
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
