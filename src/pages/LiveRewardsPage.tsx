import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Search } from 'lucide-react';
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
      <div className="page-header">
        <div>
          <h1 className="page-title">Live Time Reward Users — 2 Live Complete Claim Coins</h1>
          <p className="page-subtitle">
            Rule: Complete {rule?.requiredSessions ?? 2} live sessions to claim {rule?.rewardCoins ?? 500} bonus coins
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
        <input
          className="input"
          placeholder="Search user by name, ID or phone..."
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
              <th>User</th>
              <th>Country</th>
              <th>Agency</th>
              <th>BD</th>
              <th>Lives Completed</th>
              <th>Reward</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No users found</td></tr>
            ) : (
              users.map((u, idx) => (
                <tr key={u.userId}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td>{u.country}</td>
                  <td>{u.agencyName} ({u.agencyCode})</td>
                  <td>{u.bdName}</td>
                  <td>{u.liveSessionsCompleted} / {u.requiredSessions}</td>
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
                      <span style={{ color: '#16a34a', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
