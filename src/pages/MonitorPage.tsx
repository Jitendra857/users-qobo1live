import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Check,
  Eye,
  Lock,
  Mic,
  PowerOff,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Unlock,
  Users,
  Video,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const MonitorPage: React.FC = () => {
  const [tab, setTab] = useState<'rooms' | 'users' | 'reports'>('rooms');
  const [streamType, setStreamType] = useState<'video' | 'audio'>('video');
  const [rooms, setRooms] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [loading, setLoading] = useState(false);

  // Seat Lock modal for voice rooms
  const [seatModalRoom, setSeatModalRoom] = useState<any>(null);
  const [lockedSeats, setLockedSeats] = useState<number[]>([]);
  const [lockAll, setLockAll] = useState(false);
  const [reason, setReason] = useState('');

  const loadRooms = async (targetType = streamType) => {
    setLoading(true);
    try {
      const res = await api.get('/live/streams', { params: { type: targetType, status: 'live' } });
      setRooms(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load live rooms');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async (q = userSearch) => {
    setLoading(true);
    try {
      const res = await api.get('/monitor/users', { params: { search: q.trim() || undefined } });
      setUsers(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/support/reports', { params: { status: 'all' } });
      setReports(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'rooms') loadRooms(streamType);
    if (tab === 'users') loadUsers();
    if (tab === 'reports') loadReports();
  }, [tab, streamType]);

  const handleCloseRoom = async (room: any) => {
    try {
      await api.post(`/monitor/rooms/${room.id}/close`, {
        type: streamType,
        reason: 'Closed by Monitor surveillance',
      });
      toast.success('Room / Live stream closed!');
      loadRooms(streamType);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to close room');
    }
  };

  const handleUserStatus = async (u: any, nextStatus: 'active' | 'banned') => {
    try {
      await api.post(`/monitor/users/${u.id}/status`, { status: nextStatus });
      toast.success(`User ${u.name || u.id} marked as ${nextStatus}`);
      loadUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleResolveReport = async (id: string) => {
    try {
      await api.post(`/support/reports/${id}/resolve`);
      toast.success('Report resolved');
      loadReports();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to resolve report');
    }
  };

  const openSeatLock = (room: any) => {
    setSeatModalRoom(room);
    setLockedSeats(Array.isArray(room.seatLock?.lockedSeats) ? room.seatLock.lockedSeats : []);
    setLockAll(Boolean(room.seatLock?.lockAll));
    setReason(room.seatLock?.reason || '');
  };

  const saveSeatLock = async () => {
    if (!seatModalRoom) return;
    try {
      await api.put(`/rooms/${seatModalRoom.id}/seat-lock`, { lockedSeats, lockAll, reason });
      toast.success('Room seat lock updated');
      setSeatModalRoom(null);
      loadRooms(streamType);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save seat lock');
    }
  };

  const pendingReports = reports.filter((r) => r.status === 'pending').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Monitor ID Desk (Live Surveillance)</h1>
          <p className="page-subtitle">
            Monitor live video/voice rooms, close rule-breaking streams, ban/unban users &amp; resolve reports
          </p>
        </div>
        <button
          className="btn btn-outline"
          onClick={() => (tab === 'rooms' ? loadRooms(streamType) : tab === 'users' ? loadUsers() : loadReports())}
          disabled={loading}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* KPI Strip */}
      <div className="listing-kpi-strip">
        <div className={`listing-kpi-card clickable ${tab === 'rooms' ? 'active-ring' : ''}`} onClick={() => setTab('rooms')}>
          <div>
            <div className="listing-kpi-label">Active {streamType === 'video' ? 'Video' : 'Voice'} Rooms</div>
            <div className="listing-kpi-val" style={{ color: '#16a34a' }}>{rooms.length}</div>
            <div className="listing-kpi-sub">Click to monitor</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#dcfce7', color: '#15803d' }}>
            <Radio size={19} />
          </div>
        </div>

        <div className={`listing-kpi-card clickable ${tab === 'users' ? 'active-ring' : ''}`} onClick={() => setTab('users')}>
          <div>
            <div className="listing-kpi-label">Users Monitor</div>
            <div className="listing-kpi-val">{users.length}</div>
            <div className="listing-kpi-sub">Ban / Unban control</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Users size={19} />
          </div>
        </div>

        <div className={`listing-kpi-card clickable ${tab === 'reports' ? 'active-ring' : ''}`} onClick={() => setTab('reports')}>
          <div>
            <div className="listing-kpi-label">Pending Room Reports</div>
            <div className="listing-kpi-val" style={{ color: '#d97706' }}>{pendingReports}</div>
            <div className="listing-kpi-sub">Abuse / violation alerts</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fef3c7', color: '#b45309' }}>
            <AlertTriangle size={19} />
          </div>
        </div>
      </div>

      {/* Main Unified Surface */}
      <div className="data-surface">
        <div className="data-toolbar">
          <div className="segmented-tabs">
            <button type="button" className={`segmented-tab ${tab === 'rooms' ? 'active' : ''}`} onClick={() => setTab('rooms')}>
              <Eye size={14} /> Live Rooms
            </button>
            <button type="button" className={`segmented-tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
              <Users size={14} /> Users Monitor
            </button>
            <button type="button" className={`segmented-tab ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}>
              <AlertTriangle size={14} /> Room Reports
              {pendingReports > 0 && <span className="tab-count">{pendingReports}</span>}
            </button>
          </div>

          {tab === 'rooms' && (
            <div className="segmented-tabs">
              <button
                type="button"
                className={`segmented-tab ${streamType === 'video' ? 'active' : ''}`}
                onClick={() => setStreamType('video')}
              >
                <Video size={14} /> Video Streams
              </button>
              <button
                type="button"
                className={`segmented-tab ${streamType === 'audio' ? 'active' : ''}`}
                onClick={() => setStreamType('audio')}
              >
                <Mic size={14} /> Voice Rooms
              </button>
            </div>
          )}

          {tab === 'users' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadUsers(userSearch);
              }}
              style={{ display: 'flex', gap: 8, flex: '1 1 260px', maxWidth: 420 }}
            >
              <div className="search-input-wrap">
                <Search size={15} className="search-input-icon" />
                <input
                  className="input"
                  placeholder="Search user name, Magic ID, phone..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">Search</button>
            </form>
          )}
        </div>

        <div className="table-scroll">
          {tab === 'rooms' ? (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Room / Stream Title</th>
                  <th>Host</th>
                  <th>Agency</th>
                  <th>{streamType === 'video' ? 'Viewers' : 'Seats'}</th>
                  <th>Status</th>
                  <th>Monitor Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>Loading live rooms...</td></tr>
                ) : rooms.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 0 }}>
                      <div className="empty-state">
                        <div className="empty-icon-ring"><Eye size={22} /></div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>No live {streamType} rooms right now</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          Active streams within your monitoring scope will appear here.
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  rooms.map((r, idx) => (
                    <tr key={r.id}>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                      <td style={{ fontWeight: 700 }}>{r.title || 'Live Room'}</td>
                      <td>
                        <div className="avatar-chip">
                          <span className="avatar-dot">{(r.host?.name || 'H').slice(0, 1).toUpperCase()}</span>
                          <div>
                            <div style={{ fontWeight: 700 }}>{r.host?.name || '-'}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{r.host?.id || ''}</div>
                          </div>
                        </div>
                      </td>
                      <td>{r.agencyName} <span className="id-chip">{r.agencyCode}</span></td>
                      <td>{streamType === 'video' ? r.viewerCount : `${r.seatConfig || 8} Seats`}</td>
                      <td><span className="badge badge-green">Live</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {streamType === 'audio' && (
                            <button className="btn btn-outline btn-sm" onClick={() => openSeatLock(r)}>
                              {r.seatLock?.lockAll || r.seatLock?.lockedSeats?.length > 0 ? (
                                <><Lock size={13} /> Seats</>
                              ) : (
                                <><Unlock size={13} /> Sit Lock</>
                              )}
                            </button>
                          )}
                          <button className="btn btn-danger btn-sm" onClick={() => handleCloseRoom(r)}>
                            <PowerOff size={13} /> Close Room
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : tab === 'users' ? (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Magic ID</th>
                  <th>Agency</th>
                  <th>Role</th>
                  <th>Beans</th>
                  <th>Status</th>
                  <th>Monitor Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32 }}>Searching users...</td></tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ padding: 0 }}>
                      <div className="empty-state">
                        <div className="empty-icon-ring"><Users size={22} /></div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>No matching users found</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          Search by name, Magic ID, or phone number to monitor or ban/unban a user.
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  users.map((u, idx) => (
                    <tr key={u.id}>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                      <td>
                        <div className="avatar-chip">
                          <span className="avatar-dot">{(u.name || 'U').slice(0, 1).toUpperCase()}</span>
                          <div>
                            <div style={{ fontWeight: 700 }}>{u.name || 'Unnamed'}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{u.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="id-chip">{u.id}</span></td>
                      <td>{u.agencyName} <span className="id-chip">{u.agencyCode}</span></td>
                      <td><span className="badge badge-indigo">{u.role}</span></td>
                      <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{u.beans?.toLocaleString() || 0}</td>
                      <td>
                        <span className={`badge ${u.status === 'active' ? 'badge-green' : 'badge-red'}`}>
                          {u.status}
                        </span>
                      </td>
                      <td>
                        {u.status === 'active' ? (
                          <button className="btn btn-danger btn-sm" onClick={() => handleUserStatus(u, 'banned')}>
                            <Ban size={13} /> Ban User
                          </button>
                        ) : (
                          <button className="btn btn-success btn-sm" onClick={() => handleUserStatus(u, 'active')}>
                            <ShieldCheck size={13} /> Unban User
                          </button>
                        )}
                      </td>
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
                  <th>Room / Host</th>
                  <th>Reported By</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>Loading reports...</td></tr>
                ) : reports.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: 0 }}>
                      <div className="empty-state">
                        <div className="empty-icon-ring"><ShieldCheck size={22} /></div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>No room reports</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>All clean! No pending room violations.</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  reports.map((rep, idx) => (
                    <tr key={rep.id}>
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{rep.room?.title || 'Room'}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>Host: {rep.room?.host?.name || '-'}</div>
                      </td>
                      <td>{rep.reporter?.name || rep.reporterId}</td>
                      <td style={{ whiteSpace: 'normal', maxWidth: 280 }}>{rep.reason}</td>
                      <td>
                        <span className={`badge ${rep.status === 'resolved' ? 'badge-green' : 'badge-amber'}`}>
                          {rep.status}
                        </span>
                      </td>
                      <td>{new Date(rep.createdAt).toLocaleDateString('en-GB')}</td>
                      <td>
                        {rep.status !== 'resolved' ? (
                          <button className="btn btn-success btn-sm" onClick={() => handleResolveReport(rep.id)}>
                            <Check size={13} /> Resolve
                          </button>
                        ) : (
                          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Resolved</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {seatModalRoom && (
        <div className="modal-overlay" onClick={() => setSeatModalRoom(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Monitor Seat Lock — {seatModalRoom.title}</h2>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, fontWeight: 600, fontSize: 13.5 }}>
              <input type="checkbox" checked={lockAll} onChange={(e) => setLockAll(e.target.checked)} />
              Lock All Seats in Room
            </label>
            <div className="seat-grid">
              {Array.from({ length: seatModalRoom.seatConfig || 8 }, (_, i) => i + 1).map((seatNo) => {
                const isLocked = lockAll || lockedSeats.includes(seatNo);
                return (
                  <button
                    key={seatNo}
                    type="button"
                    disabled={lockAll}
                    className={`seat-tile ${isLocked ? 'locked' : ''}`}
                    onClick={() =>
                      setLockedSeats((prev) =>
                        prev.includes(seatNo) ? prev.filter((s) => s !== seatNo) : [...prev, seatNo].sort((a, b) => a - b)
                      )
                    }
                  >
                    {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
                    Seat {seatNo}
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => setSeatModalRoom(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveSeatLock}>Save Seat Lock</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
