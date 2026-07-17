import React, { useEffect, useState } from 'react';
import { client } from '../api/client';
import { Draw } from '../types';

export default function WinnersPage() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDraws();
  }, []);

  const loadDraws = async () => {
    try {
      setLoading(true);
      const data = await client.getLatestDraws(50);
      setDraws(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load draws');
    } finally {
      setLoading(false);
    }
  };

  const getPotEmoji = (runtime: string) => {
    const emojis: Record<string, string> = {
      TAG: '⚡',
      WOCHE: '📅',
      MONAT: '📆',
      JAHR: '🎊',
    };
    return emojis[runtime] || '🎰';
  };

  const getPotColor = (runtime: string) => {
    const colors: Record<string, string> = {
      TAG: 'from-green-600 to-green-700',
      WOCHE: 'from-blue-600 to-blue-700',
      MONAT: 'from-purple-600 to-purple-700',
      JAHR: 'from-amber-600 to-amber-700',
    };
    return colors[runtime] || 'from-slate-600 to-slate-700';
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-400">Loading draws...</div>;
  }

  if (error) {
    return <div className="bg-red-500 text-white p-4 rounded-lg">{error}</div>;
  }

  if (draws.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-2xl font-bold text-white mb-2">No draws yet</div>
        <p className="text-slate-400">Check back later for results!</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">🏆 Winners History</h1>
        <p className="text-slate-400">See all past draws and winners</p>
      </div>

      <div className="grid gap-4">
        {draws.map((draw, idx) => (
          <div
            key={draw.id}
            className={`bg-gradient-to-r ${getPotColor(draw.pot?.runtime || 'TAG')} rounded-lg p-6 text-white shadow-lg hover:shadow-2xl transition transform hover:scale-105`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-4xl">{getPotEmoji(draw.pot?.runtime || 'TAG')}</span>
                  <div>
                    <div className="text-2xl font-bold">{draw.pot?.name}</div>
                    <div className="text-sm text-slate-200">Draw #{draws.length - idx}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4 bg-black bg-opacity-30 p-4 rounded">
                  <div>
                    <div className="text-xs text-slate-300 opacity-75">Winner</div>
                    <div className="font-bold text-lg">{draw.winner?.name || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-300 opacity-75">Prize</div>
                    <div className="font-bold text-2xl text-yellow-300">€{draw.payout.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-300 opacity-75">Drawn</div>
                    <div className="font-bold">{new Date(draw.drawing).toLocaleDateString()}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {draws.length > 0 && (
        <div className="text-center pt-8 border-t border-slate-700">
          <p className="text-slate-400 text-sm">
            Total draws shown: {draws.length} · Last draw: {new Date(draws[0].drawing).toLocaleDateString()}
          </p>
        </div>
      )}
    </div>
  );
}
