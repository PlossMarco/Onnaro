import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuthStore } from '../store/auth.store';
import { Pot } from '../types';
import { PotCard } from '../components/PotCard';

export default function HomePage() {
  const [pots, setPots] = useState<Pot[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [potsData, userMe] = await Promise.all([
        apiClient.getPots(),
        apiClient.getMe(),
      ]);
      setPots(potsData);
      updateUser(userMe);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTicket = async () => {
    try {
      const updated = await apiClient.addTicket();
      updateUser(updated);
    } catch (err) {
      alert('Error adding ticket');
    }
  };

  const handlePotClick = (pot: Pot) => {
    navigate(`/stake/${pot.id}`);
  };

  if (loading) return <div className="text-white p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 p-6">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-3xl font-bold text-amber-400">
            🎰 AppGlückspot
          </h1>
          <div className="text-white">
            <p className="font-bold">{user?.name}</p>
            <p className="text-amber-400">🎟️ {user?.tickets.toFixed(2)} Tickets</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Pots Grid */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">
            Available Pots
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {pots.map((pot) => (
              <PotCard
                key={pot.id}
                pot={pot}
                onClick={() => handlePotClick(pot)}
              />
            ))}
          </div>
        </div>

        {/* Watch Ad Button */}
        <div className="text-center">
          <button
            onClick={handleAddTicket}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold py-4 px-12 rounded-lg transition transform hover:scale-105"
          >
            ▶️ Watch Ad & Earn Tickets
          </button>
          <p className="text-slate-400 mt-4 text-sm">
            Exponential rewards: 1 → 2 → 4 → 8 → 16 tickets per video
          </p>
        </div>

        {/* Login Streak */}
        {user && (
          <div className="bg-slate-700 rounded-lg p-6 text-center">
            <p className="text-slate-300 mb-2">
              🔥 Login Streak: <span className="text-amber-400 font-bold">{user.consecutiveLoginDays}/7</span>
            </p>
            <p className="text-sm text-slate-400">
              {user.consecutiveLoginDays === 7
                ? 'You earned 2 bonus tickets today! Streak reset.'
                : `Login ${7 - user.consecutiveLoginDays} more days for 2 bonus tickets`}
            </p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate('/winners')}
            className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-6 rounded transition"
          >
            🏆 Winners
          </button>
          <button
            onClick={() => navigate('/profile')}
            className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-6 rounded transition"
          >
            👤 Profile
          </button>
          <button
            onClick={() => navigate('/admin')}
            className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-6 rounded transition"
          >
            🔧 Admin
          </button>
        </div>
      </div>
    </div>
  );
}
