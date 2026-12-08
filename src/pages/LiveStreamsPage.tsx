import React, { useEffect, useState } from 'react';
import { Lock, RefreshCw, Unlock } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

interface LiveStreamsPageProps {
  type: 'video' | 'audio';
  status: 'live' | 'ended';
  title: string;
}

export const LiveStreamsPage: React.FC<LiveStreamsPageProps> = ({ type, status, title }) => {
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
      const res = await api.get('/live/streams', { params: { type, status } });
      setItems(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load streams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [type, status]);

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
      await api.put(`/rooms/${seatModalRoom.id}/seat-lock`, {
        lockedSeats,
        lockAll,
        reason,
      });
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
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">
            {type === 'audio' ? 'Voice Rooms & Room Sit Lock Control' : 'Live Video Broadcasts'}
          </p>
        </div>
        <button className="btn btn-outline" onClick={load} disabled={loading}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Sr</th>
              <th>Room / Stream Title</th>
              <th>Host Name</th>
              <th>Country</th>
              <th>Agency</th>
              <th>BD Name</th>
              <th>{type === 'video' ? 'Viewers' : 'Seats'}</th>
              <th>Status</th>
              {type === 'audio' && status === 'live' && <th>Room Sit Lock</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 24 }}>Loading...</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>
                  No records found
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
                  <td>{item.host?.country || item.country || '-'}</td>
                  <td>{item.agencyName} <span className="id-chip">{item.agencyCode}</span></td>
                  <td>{item.bdName}</td>
                  <td>{type === 'video' ? item.viewerCount : `${item.seatConfig || 8} Seats`}</td>
                  <td>
                    <span className={`badge ${status === 'live' ? 'badge-green' : 'badge-amber'}`}>
                      {status === 'live' ? '● Live' : 'Ended'}
                    </span>
                  </td>
                  {type === 'audio' && status === 'live' && (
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
              <input
                type="checkbox"
                checked={lockAll}
                onChange={(e) => setLockAll(e.target.checked)}
              />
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
              <input
                className="input"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Host locked VIP seats"
              />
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
