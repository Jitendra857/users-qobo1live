import React, { useEffect, useState } from 'react';
import { Gift, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const FreeEntryFramePage: React.FC = () => {
  const [enabled, setEnabled] = useState(true);
  const [durationDays, setDurationDays] = useState(3);
  const [frames, setFrames] = useState<any[]>([]);
  const [grants, setGrants] = useState<any[]>([]);
  const [userQuery, setUserQuery] = useState('');
  const [foundUsers, setFoundUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedFrameId, setSelectedFrameId] = useState('');

  const load = async () => {
    try {
      const res = await api.get('/free-entry-frame');
      const d = res.data.data;
      setEnabled(d.enabled);
      setDurationDays(d.durationDays);
      setFrames(d.frames || []);
      setGrants(d.recentGrants || []);
      if (d.frames?.length > 0 && !selectedFrameId) {
        setSelectedFrameId(d.frames[0].id);
      }
    } catch {
      toast.error('Failed to load free entry frame config');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveRule = async () => {
    try {
      await api.put('/free-entry-frame', { enabled, durationDays });
      toast.success('3-Day Free Entry Frame rule updated');
    } catch {
      toast.error('Failed to save rule');
    }
  };

  const searchUsers = async () => {
    if (!userQuery.trim()) return;
    const res = await api.get('/users/search', { params: { q: userQuery } });
    const list = res.data.data || [];
    setFoundUsers(list);
    if (list.length > 0) setSelectedUserId(list[0].id);
  };

  const grantFrame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return toast.error('Select a user first');
    try {
      await api.post('/free-entry-frame/grant', {
        userId: selectedUserId,
        frameId: selectedFrameId || undefined,
        days: durationDays,
      });
      toast.success(`${durationDays}-day free entry frame granted!`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Grant failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Super Admin — Teen Din Free Entry Frame</h1>
          <p className="page-subtitle">Configure 3-day free entry frame policy &amp; grant directly to users</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Global Rule Configuration</h3>
        <div className="form-grid" style={{ alignItems: 'end' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600 }}>
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
            Enable Free Entry Frame Program
          </label>
          <div className="field-group">
            <label className="field-label">Free Validity (Days)</label>
            <input
              type="number"
              min={1}
              max={30}
              className="input"
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
            />
          </div>
          <div>
            <button className="btn btn-primary" onClick={saveRule}>Save Rule</button>
          </div>
        </div>
      </div>

      <form className="card" onSubmit={grantFrame} style={{ marginBottom: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700 }}>Grant {durationDays}-Day Free Entry Frame to User</h3>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            className="input"
            placeholder="Search user by Name, ID, Phone..."
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
          />
          <button type="button" className="btn btn-outline" onClick={searchUsers}>
            <Search size={15} /> Find User
          </button>
        </div>
        <div className="form-grid">
          <div className="field-group">
            <label className="field-label">User *</label>
            <select className="select" value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} required>
              <option value="">-- Select user --</option>
              {foundUsers.map((u) => (
                <option key={u.id} value={u.id}>{u.name || 'Unnamed'} ({u.id})</option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">Entry Frame</label>
            <select className="select" value={selectedFrameId} onChange={(e) => setSelectedFrameId(e.target.value)}>
              {frames.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <button className="btn btn-primary" type="submit">
            <Gift size={15} /> Grant {durationDays}-Day Free Frame
          </button>
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Sr</th>
              <th>User</th>
              <th>User ID</th>
              <th>Frame Name</th>
              <th>Equipped</th>
              <th>Expires At</th>
            </tr>
          </thead>
          <tbody>
            {grants.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No frame grants yet</td></tr>
            ) : (
              grants.map((g, idx) => (
                <tr key={g.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{g.user?.name || 'User'}</td>
                  <td>{g.userId}</td>
                  <td>{g.name}</td>
                  <td>{g.isEquipped ? 'Yes' : 'No'}</td>
                  <td>{g.expiresAt ? new Date(g.expiresAt).toLocaleString() : 'Permanent'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
