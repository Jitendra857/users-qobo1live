import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Plus, Search, UserPlus, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const HostsPage: React.FC<{ mode: 'add' | 'view' }> = ({ mode }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // View Hosts state
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [hosts, setHosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Add Host state
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResults, setLookupResults] = useState<any[]>([]);
  const [agencies, setAgencies] = useState<any[]>([]);
  const [form, setForm] = useState({
    userId: '',
    hostName: '',
    whatsapp: '',
    country: 'India',
    agencyCode: user?.agencyCode || '',
  });

  const loadHosts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/hosts', { params: { status, search: search || undefined } });
      setHosts(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load hosts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'view') {
      loadHosts();
    } else if (user?.role !== 'agency') {
      api.get('/agencies').then((res) => {
        const list = res.data.data || [];
        setAgencies(list);
        if (list.length > 0 && !form.agencyCode) {
          setForm((prev) => ({ ...prev, agencyCode: list[0].code }));
        }
      }).catch(() => {});
    }
  }, [mode, status]);

  const handleLookup = async () => {
    if (lookupQuery.trim().length < 3) {
      toast.error('Enter at least 3 characters (Magic ID, Phone, or Name)');
      return;
    }
    try {
      const res = await api.get('/hosts/lookup', { params: { q: lookupQuery } });
      const list = res.data.data || [];
      setLookupResults(list);
      if (list.length === 0) toast('No matching app user found');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lookup failed');
    }
  };

  const selectUser = (u: any) => {
    setForm((prev) => ({
      ...prev,
      userId: u.id,
      hostName: u.name || prev.hostName,
      country: u.country || prev.country,
    }));
    toast.success(`Selected ${u.name || u.id}`);
  };

  const handleAddHost = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/hosts/add', form);
      toast.success('Host added to agency successfully!');
      navigate('/hosts/view');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add host');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async (id: string, nextStatus: 'approved' | 'rejected') => {
    try {
      await api.post(`/hosts/${id}/process`, { status: nextStatus });
      toast.success(`Host ${nextStatus}`);
      loadHosts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  if (mode === 'add') {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Add Host</h1>
            <p className="page-subtitle">Search any Qobo1live user by Magic ID, Phone, or Name and add to your agency</p>
          </div>
          <button className="btn btn-outline" onClick={() => navigate('/hosts/view')}>
            <ArrowLeft size={15} /> Back to Hosts
          </button>
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div className="section-heading" style={{ marginBottom: 12 }}>1. Find Existing App User (Optional)</div>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              className="input"
              placeholder="Enter Magic ID (idc...), Phone Number, or Name..."
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
            />
            <button type="button" className="btn btn-primary" onClick={handleLookup}>
              <Search size={15} /> Find User
            </button>
          </div>

          {lookupResults.length > 0 && (
            <div className="table-wrap" style={{ marginTop: 14 }}>
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Magic ID</th>
                    <th>Country</th>
                    <th>Current Agency</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {lookupResults.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="avatar-chip">
                          <span className="avatar-dot">{(u.name || 'U').slice(0, 1).toUpperCase()}</span>
                          <span>{u.name || 'Unnamed'}</span>
                        </div>
                      </td>
                      <td><span className="id-chip">{u.id}</span></td>
                      <td>{u.country || '-'}</td>
                      <td>{u.agencyCode || 'None'}</td>
                      <td>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => selectUser(u)}>
                          Select
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <form className="card" onSubmit={handleAddHost} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="section-heading">2. Host Details</div>
          <div className="form-grid">
            {user?.role !== 'agency' && (
              <div className="field-group">
                <label className="field-label">Select Agency *</label>
                <select
                  className="select"
                  required
                  value={form.agencyCode}
                  onChange={(e) => setForm({ ...form, agencyCode: e.target.value })}
                >
                  <option value="">-- Choose Agency --</option>
                  {agencies.map((a) => (
                    <option key={a.id} value={a.code}>
                      {a.name} ({a.code})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="field-group">
              <label className="field-label">User ID / Magic ID</label>
              <input
                className="input"
                value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })}
                placeholder="idc... (auto-filled when selected above)"
              />
            </div>
            <div className="field-group">
              <label className="field-label">Host Name *</label>
              <input
                className="input"
                required
                value={form.hostName}
                onChange={(e) => setForm({ ...form, hostName: e.target.value })}
                placeholder="Host display name"
              />
            </div>
            <div className="field-group">
              <label className="field-label">WhatsApp / Phone</label>
              <input
                className="input"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="+91 ..."
              />
            </div>
            <div className="field-group">
              <label className="field-label">Country</label>
              <input
                className="input"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              <UserPlus size={15} /> {loading ? 'Adding Host...' : 'Add Host to Agency'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Hosts</h1>
          <p className="page-subtitle">Hosts belonging to your agencies</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/hosts/add')}>
          <Plus size={15} /> Add Host
        </button>
      </div>

      <div className="listing-kpi-strip">
        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">Listed Hosts</div>
            <div className="listing-kpi-val">{hosts.length}</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Users size={18} />
          </div>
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
          placeholder="Search host name, Magic ID, agency code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-primary" onClick={loadHosts}>
          <Search size={15} /> Search
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Host</th>
              <th>Agency</th>
              <th>Country</th>
              <th>WhatsApp</th>
              <th>Beans</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 28 }}>Loading...</td></tr>
            ) : hosts.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}>
                  No hosts in your agency yet. Click "+ Add Host" to add one.
                </td>
              </tr>
            ) : (
              hosts.map((h, idx) => (
                <tr key={h.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <div className="avatar-chip">
                      <span className="avatar-dot">{(h.hostName || 'H').slice(0, 1).toUpperCase()}</span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{h.hostName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{h.magicId}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{h.agencyName}</div>
                    <span className="id-chip">{h.agencyCode}</span>
                  </td>
                  <td>{h.country}</td>
                  <td>{h.whatsapp}</td>
                  <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{h.beans?.toLocaleString() || 0}</td>
                  <td>
                    <span className={`badge ${h.status === 'approved' ? 'badge-green' : h.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>
                      {h.status}
                    </span>
                  </td>
                  <td>
                    {h.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleProcess(h.id, 'approved')}>
                          <Check size={13} /> Approve
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleProcess(h.id, 'rejected')}>
                          <X size={13} /> Reject
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Active</span>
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
