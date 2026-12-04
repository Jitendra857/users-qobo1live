import React, { useEffect, useState } from 'react';
import { Ban, CheckCircle, RefreshCw, Search, Square } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const UsersMonitorPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [data, setData] = useState<any>({ activeVideos: [], activeAudioRooms: [], recentUsers: [] });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/monitor', { params: { search: search || undefined } });
      setData(res.data.data || { activeVideos: [], activeAudioRooms: [], recentUsers: [] });
    } catch {
      toast.error('Failed to load users monitor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stopLive = async (kind: 'video' | 'room', id: string) => {
    try {
      await api.post('/monitor/stop', { kind, id });
      toast.success('Stream/Room stopped');
      load();
    } catch {
      toast.error('Failed to stop');
    }
  };

  const toggleBan = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'banned' : 'active';
    try {
      await api.patch(`/monitor/users/${userId}/status`, { status: nextStatus });
      toast.success(`User marked as ${nextStatus}`);
      load();
    } catch {
      toast.error('Failed to update user');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users Monitor</h1>
          <p className="page-subtitle">Real-time monitoring of live video streams, voice rooms &amp; user accounts</p>
        </div>
        <button className="btn btn-outline" onClick={load} disabled={loading}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="stat-grid" style={{ marginBottom: 18 }}>
        <div className="pastel-card pastel-sky">
          <div>
            <div className="pastel-label">Active Video Streams</div>
            <div className="pastel-value">{data.activeVideos.length}</div>
          </div>
        </div>
        <div className="pastel-card pastel-lavender">
          <div>
            <div className="pastel-label">Active Voice Rooms</div>
            <div className="pastel-value">{data.activeAudioRooms.length}</div>
          </div>
        </div>
        <div className="pastel-card pastel-mint">
          <div>
            <div className="pastel-label">Monitored Users</div>
            <div className="pastel-value">{data.recentUsers.length}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Active Live Rooms &amp; Streams</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Title</th>
                <th>Host</th>
                <th>Country</th>
                <th>Viewers / Seats</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.activeVideos.length === 0 && data.activeAudioRooms.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 20, color: 'var(--text-secondary)' }}>No live rooms right now</td></tr>
              ) : (
                <>
                  {data.activeVideos.map((v: any) => (
                    <tr key={v.id}>
                      <td><span className="badge badge-indigo">Video</span></td>
                      <td style={{ fontWeight: 600 }}>{v.name}</td>
                      <td>{v.host?.name || '-'}</td>
                      <td>{v.host?.country || '-'}</td>
                      <td>{v.viewerCount} viewers</td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => stopLive('video', v.id)}>
                          <Square size={12} /> Force Stop
                        </button>
                      </td>
                    </tr>
                  ))}
                  {data.activeAudioRooms.map((r: any) => (
                    <tr key={r.id}>
                      <td><span className="badge badge-amber">Voice Room</span></td>
                      <td style={{ fontWeight: 600 }}>{r.title}</td>
                      <td>{r.host?.name || '-'}</td>
                      <td>{r.country || '-'}</td>
                      <td>{r.seatConfig} seats</td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => stopLive('room', r.id)}>
                          <Square size={12} /> Close Room
                        </button>
                      </td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>User Activity Monitor</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              placeholder="Search user name, ID, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 240 }}
            />
            <button className="btn btn-primary" onClick={load}><Search size={15} /></button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>User ID</th>
                <th>Role</th>
                <th>Country</th>
                <th>Coins</th>
                <th>Beans</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.recentUsers.map((u: any) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.name || 'Unnamed'}</td>
                  <td>{u.id}</td>
                  <td>{u.role}</td>
                  <td>{u.country || '-'}</td>
                  <td>{Math.round(u.coins || 0)}</td>
                  <td>{Math.round(u.diamonds || 0)}</td>
                  <td>
                    <span className={`badge ${u.status === 'active' ? 'badge-green' : 'badge-red'}`}>{u.status}</span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${u.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => toggleBan(u.id, u.status)}
                    >
                      {u.status === 'active' ? <><Ban size={13} /> Ban</> : <><CheckCircle size={13} /> Unban</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
