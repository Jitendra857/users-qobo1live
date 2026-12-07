import React, { useEffect, useState } from 'react';
import { Search, Tag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

const PRESET_TAGS = [
  { name: 'Official Anchor', color: '#4f46e5' },
  { name: 'VIP Host', color: '#db2777' },
  { name: 'Rising Star', color: '#d97706' },
  { name: 'Top Earner', color: '#059669' },
];

export const AnchorTagsPage: React.FC = () => {
  const [userQuery, setUserQuery] = useState('');
  const [foundUsers, setFoundUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [tagName, setTagName] = useState('Official Anchor');
  const [tagColor, setTagColor] = useState('#4f46e5');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTags = async () => {
    setLoading(true);
    try {
      const res = await api.get('/anchor-tags');
      setTags(res.data.data || []);
    } catch {
      toast.error('Failed to load anchor tags');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTags();
  }, []);

  const searchUsers = async () => {
    if (!userQuery.trim()) return;
    try {
      const res = await api.get('/users/search', { params: { q: userQuery } });
      const list = res.data.data || [];
      setFoundUsers(list);
      if (list.length > 0) setSelectedUserId(list[0].id);
      if (list.length === 0) toast('No host in your team matched this query');
    } catch {
      toast.error('User search failed');
    }
  };

  const assignTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      toast.error('Please search and select a host from your team first');
      return;
    }
    try {
      await api.post('/anchor-tags', { userId: selectedUserId, tagName, tagColor, notes });
      toast.success('Tag assigned to host!');
      setNotes('');
      loadTags();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to assign tag');
    }
  };

  const removeTag = async (id: string) => {
    try {
      await api.delete(`/anchor-tags/${id}`);
      toast.success('Tag removed');
      loadTags();
    } catch {
      toast.error('Failed to remove tag');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Anchor Tags — Assign User</h1>
          <p className="page-subtitle">Assign official anchor badges/tags to hosts inside your team</p>
        </div>
      </div>

      <form className="card" onSubmit={assignTag} style={{ marginBottom: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="section-heading">1. Find Host in Your Team</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            className="input"
            placeholder="Search your team host by Name or ID (idc...)..."
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
          />
          <button type="button" className="btn btn-outline" onClick={searchUsers}>
            <Search size={15} /> Find Host
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>Quick Presets:</span>
          {PRESET_TAGS.map((p) => (
            <button
              key={p.name}
              type="button"
              className="preset-chip"
              onClick={() => {
                setTagName(p.name);
                setTagColor(p.color);
              }}
            >
              {p.name}
            </button>
          ))}
          <span className="badge" style={{ background: tagColor, color: '#fff', marginLeft: 'auto' }}>
            Preview: {tagName || 'Tag'}
          </span>
        </div>

        <div className="form-grid">
          <div className="field-group">
            <label className="field-label">Select Host *</label>
            <select className="select" value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} required>
              <option value="">-- Search host above --</option>
              {foundUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name || 'Unnamed'} ({u.id}) — {u.country || 'Global'}
                </option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">Tag Name *</label>
            <input className="input" value={tagName} onChange={(e) => setTagName(e.target.value)} required />
          </div>
          <div className="field-group">
            <label className="field-label">Tag Color</label>
            <input className="input" type="color" value={tagColor} onChange={(e) => setTagColor(e.target.value)} style={{ height: 42 }} />
          </div>
          <div className="field-group">
            <label className="field-label">Notes</label>
            <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional note" />
          </div>
        </div>

        <div>
          <button className="btn btn-primary" type="submit">
            <Tag size={15} /> Assign Tag
          </button>
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Sr</th>
              <th>Host</th>
              <th>Magic ID</th>
              <th>Country</th>
              <th>Tag</th>
              <th>Assigned By</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
            ) : tags.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No tags assigned yet</td></tr>
            ) : (
              tags.map((t, idx) => (
                <tr key={t.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <div className="avatar-chip">
                      <span className="avatar-dot">{(t.userName || 'U').slice(0, 1).toUpperCase()}</span>
                      <span>{t.userName}</span>
                    </div>
                  </td>
                  <td><span className="id-chip">{t.magicId}</span></td>
                  <td>{t.country}</td>
                  <td>
                    <span className="badge" style={{ background: t.tagColor, color: '#fff' }}>{t.tagName}</span>
                  </td>
                  <td>{t.assignedByName || '-'}</td>
                  <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => removeTag(t.id)}>
                      <Trash2 size={13} />
                    </button>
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
