import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/auth.store';
import { client } from '../api/client';
import { Pot, Participation } from '../types';
import { PotCard } from '../components/PotCard';

export default function StakePage() {
  const { user, updateUser } = useAuthStore();
  const [pots, setPots] = useState<Pot[]>([]);
  const [stakes, setStakes] = useState<Participation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPot, setSelectedPot] = useState<Pot | null>(null);
  const [stakeAmount, setStakeAmount] = useState<number>(1);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [potsData, stakesData] = await Promise.all([
        client.getPots(),
        client.getMyStakes(),
      ]);
      setPots(potsData);
      setStakes(stakesData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load pots');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceStake = async () => {
    if (!selectedPot || !user) return;

    const existingStake = stakes.find(s => s.potId === selectedPot.id);
    if (existingStake) {
      setError(`You already have a ${stakeAmount} ticket stake on this pot`);
      return;
    }

    if (user.tickets < stakeAmount) {
      setError(`Not enough tickets. You have ${user.tickets}, need ${stakeAmount}`);
      return;
    }

    try {
      setError('');
      await client.placeStake(selectedPot.id, stakeAmount);
      setSuccess(`Successfully placed ${stakeAmount} ticket(s) on ${selectedPot.name}!`);

      updateUser({ ...user, tickets: user.tickets - stakeAmount });
      await loadData();
      setSelectedPot(null);
      setStakeAmount(1);

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to place stake');
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-400">Loading...</div>;
  }

  const userStakesMap = new Map(stakes.map(s => [s.potId, s.stake]));

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">Place Your Stakes</h1>
        <p className="text-slate-400">Select a pot and bet your tickets</p>
      </div>

      {error && (
        <div className="bg-red-500 text-white p-4 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-500 text-white p-4 rounded-lg">
          ✅ {success}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pot Selection */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Available Pots</h2>
          <div className="space-y-3">
            {pots.map(pot => (
              <button
                key={pot.id}
                onClick={() => setSelectedPot(pot)}
                className={`w-full p-4 rounded-lg transition ${
                  selectedPot?.id === pot.id
                    ? 'bg-blue-600 ring-2 ring-blue-400'
                    : 'bg-slate-700 hover:bg-slate-600'
                }`}
              >
                <div className="flex justify-between items-start text-left">
                  <div>
                    <div className="font-bold text-white">{pot.name}</div>
                    <div className="text-sm text-slate-300">Prize: €{pot.prize.toFixed(2)}</div>
                    {userStakesMap.has(pot.id) && (
                      <div className="text-xs text-yellow-400 mt-1">
                        Your stake: {userStakesMap.get(pot.id)} 🎫
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Payout</div>
                    <div className="text-sm text-slate-300">{new Date(pot.payout).toLocaleDateString()}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Stake Placement */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Place Stake</h2>
          {selectedPot ? (
            <div className="bg-slate-700 p-6 rounded-lg space-y-4">
              <PotCard pot={selectedPot} onClick={() => {}} />

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Tickets to Stake (1-5)
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(num => (
                    <button
                      key={num}
                      onClick={() => setStakeAmount(num)}
                      className={`flex-1 py-2 rounded font-bold transition ${
                        stakeAmount === num
                          ? 'bg-green-600 text-white'
                          : 'bg-slate-600 text-slate-300 hover:bg-slate-500'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-600 p-4 rounded space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Your tickets</span>
                  <span className="text-white font-bold">{user?.tickets.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Stake cost</span>
                  <span className="text-white font-bold">-{stakeAmount}</span>
                </div>
                <div className="border-t border-slate-500 pt-2 flex justify-between text-sm">
                  <span className="text-slate-300">After stake</span>
                  <span className={`font-bold ${(user?.tickets ?? 0) - stakeAmount < 0 ? 'text-red-400' : 'text-green-400'}`}>
                    {((user?.tickets ?? 0) - stakeAmount).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={handlePlaceStake}
                disabled={(user?.tickets ?? 0) < stakeAmount}
                className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold rounded-lg transition"
              >
                Place {stakeAmount} Ticket{stakeAmount !== 1 ? 's' : ''} Stake
              </button>
            </div>
          ) : (
            <div className="bg-slate-700 p-8 rounded-lg text-center text-slate-400">
              Select a pot to place your stake
            </div>
          )}
        </div>
      </div>

      {/* Your Current Stakes */}
      {stakes.length > 0 && (
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-4">Your Active Stakes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stakes.map(stake => (
              <div key={`${stake.userId}-${stake.potId}`} className="bg-slate-700 p-4 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-white">{stake.pot?.name}</div>
                    <div className="text-sm text-slate-400">Stake: {stake.stake} 🎫</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Prize Pool</div>
                    <div className="text-lg font-bold text-green-400">€{stake.pot?.prize.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
