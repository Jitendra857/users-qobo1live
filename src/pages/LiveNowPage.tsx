import React, { useEffect, useState } from 'react';
import { Lock, Mic, RefreshCw, Unlock, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const LiveNowPage: React.FC = () => {
  const [tab, setTab] = useState<'video' | 'audio'>('video');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [seatModalRoom, setSeatModalRoom] = useState<any>(null);
  const [lockedSeats, setLockedSeats] = useState<number[]>([]);
  const [lockAll, setLockAll] = useState(false);
  const [reason, setReason] = useState('');
  const [savingSeat, setSavingSeat] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/live/streams', { params: { type: tab, status: 'live' } });
      setItems(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load live streams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [tab]);

  const openSeatLock = (room: any) => {
    setSeatModalRoom(room);
    setLockedSeats(Array.isArray(room.seatLock?.lockedSeats) ? room.seatLock.lockedSeats : []);
    setLockAll(Boolean(room.seatLock?.lockAll));
    setReason(room.seatLock?.reason || '');
  };

  const toggleSeat = (seatNo: number) => {
    setLockedSeats((prev) =>
      prev.includes(seatNo) ? prev.filter((s) => s !== seatNo) : [...prev, seatNo].sort((a, b) => a - b)
    );
  };

  const saveSeatLock = async () => {
    if (!seatModalRoom) return;
    setSavingSeat(true);
    try {
      await api.put(`/rooms/${seatModalRoom.id}/seat-lock`, { lockedSeats, lockAll, reason });
      toast.success('Room seat lock updated');
      setSeatModalRoom(null);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save seat lock');
    } finally {
      setSavingSeat(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Live Now</h1>
          <p className="page-subtitle">Real-time video broadcasts and voice rooms of your hosts</p>
        </div>
        <button className="btn btn-outline" onClick={load} disabled={loading}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button
          className={`btn ${tab === 'video' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTab('video')}
        >
          <Video size={15} /> Live Video
        </button>
        <button
          className={`btn ${tab === 'audio' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTab('audio')}
        >
          <Mic size={15} /> Voice Rooms (Seat Lock)
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Host</th>
              <th>Agency</th>
              <th>Country</th>
              <th>{tab === 'video' ? 'Viewers' : 'Seats'}</th>
              <th>Status</th>
              {tab === 'audio' && <th>Room Sit Lock</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 28 }}>Loading...</td></tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}>
                  No active {tab === 'video' ? 'video streams' : 'voice rooms'} for your hosts right now
                </td>
              </tr>
            ) : (
              items.map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{item.title || '-'}</td>
                  <td>
                    <div className="avatar-chip">
                      <span className="avatar-dot">{(item.host?.name || 'H').slice(0, 1).toUpperCase()}</span>
                      <span>{item.host?.name || '-'}</span>
                    </div>
                  </td>
                  <td>{item.agencyName} <span className="id-chip">{item.agencyCode}</span></td>
                  <td>{item.host?.country || item.country || '-'}</td>
                  <td>{tab === 'video' ? item.viewerCount : `${item.seatConfig || 8} Seats`}</td>
                  <td><span className="badge badge-green">● Live</span></td>
                  {tab === 'audio' && (
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => openSeatLock(item)}>
                        {item.seatLock?.lockAll || item.seatLock?.lockedSeats?.length > 0 ? (
                          <><Lock size={13} /> Locked ({item.seatLock.lockAll ? 'All' : item.seatLock.lockedSeats.length})</>
                        ) : (
                          <><Unlock size={13} /> Sit Lock</>
                        )}
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {seatModalRoom && (
        <div className="modal-overlay" onClick={() => setSeatModalRoom(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>Room Sit Lock — {seatModalRoom.title}</h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              Tap seats below to lock or unlock them in this Voice Room.
            </p>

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
                    onClick={() => toggleSeat(seatNo)}
                  >
                    {isLocked ? <Lock size={16} /> : <Unlock size={16} />}
                    Seat {seatNo}
                  </button>
                );
              })}
            </div>

            <div className="field-group" style={{ marginBottom: 14 }}>
              <label className="field-label">Reason (Optional)</label>
              <input className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Host locked VIP seats" />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => setSeatModalRoom(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveSeatLock} disabled={savingSeat}>
                {savingSeat ? 'Saving...' : 'Save Seat Lock'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
