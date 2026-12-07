import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Search, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const LiveRewardsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [rule, setRule] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/live/rewards', { params: { search: search || undefined } });
      setRule(res.data.data.rule);
      setUsers(res.data.data.users || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load reward users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleClaim = async (userId: string) => {
    setClaimingId(userId);
    try {
      await api.post('/live/rewards/claim-two-live', { userId });
      toast.success('2-Live bonus coins claimed successfully!');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Claim failed');
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div>
      <div className="hero-banner" style={{ padding: '18px 22px' }}>
        <div style={{ zIndex: 1 }}>
          <div className="hero-pill">
            <Sparkles size={13} /> 2-Live Milestone Reward
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 800 }}>Live Time Reward Users</h1>
          <p style={{ fontSize: 13.5, opacity: 0.9, marginTop: 2 }}>
            Hosts completing {rule?.requiredSessions ?? 2} live sessions unlock{' '}
            <strong>{rule?.rewardCoins ?? 500} bonus coins</strong>
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
        <input
          className="input"
          placeholder="Search your host by name or ID..."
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
              <th>Host</th>
              <th>Country</th>
              <th>Agency</th>
              <th>BD</th>
              <th>Live Progress</th>
              <th>Reward</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 28 }}>Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 28, color: 'var(--text-secondary)' }}>No hosts in your team yet</td></tr>
            ) : (
              users.map((u, idx) => {
                const pct = Math.min(100, Math.round((u.liveSessionsCompleted / Math.max(1, u.requiredSessions)) * 100));
                return (
                  <tr key={u.userId}>
                    <td>{idx + 1}</td>
                    <td>
                      <div className="avatar-chip">
                        <span className="avatar-dot">{(u.name || 'U').slice(0, 1).toUpperCase()}</span>
                        <span>{u.name}</span>
                      </div>
                    </td>
                    <td>{u.country}</td>
                    <td>{u.agencyName} <span className="id-chip">{u.agencyCode}</span></td>
                    <td>{u.bdName}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                        {u.liveSessionsCompleted} / {u.requiredSessions} Lives
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>{u.rewardCoins} Coins</td>
                    <td>
                      <span
                        className={`badge ${
                          u.claimStatus === 'claimed'
                            ? 'badge-green'
                            : u.claimStatus === 'eligible'
                            ? 'badge-indigo'
                            : 'badge-amber'
                        }`}
                      >
                        {u.claimStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      {u.claimStatus === 'claimed' ? (
                        <span style={{ color: '#16a34a', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 600 }}>
                          <CheckCircle2 size={15} /> Claimed
                        </span>
                      ) : (
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={u.claimStatus !== 'eligible' || claimingId === u.userId}
                          onClick={() => handleClaim(u.userId)}
                        >
                          <Award size={14} /> {claimingId === u.userId ? 'Claiming...' : 'Claim Coins'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
