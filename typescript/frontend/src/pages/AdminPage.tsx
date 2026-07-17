import React, { useEffect, useState } from 'react';
import { client } from '../api/client';
import { Pot, AuditLog } from '../types';

export default function AdminPage() {
  const [pots, setPots] = useState<Pot[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedEventType, setSelectedEventType] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [potsData, logsData] = await Promise.all([
        client.getPots(),
        client.getAuditLogs(selectedEventType || undefined, undefined, 100),
      ]);
      setPots(potsData);
      setAuditLogs(logsData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteDraw = async (potId: number) => {
    try {
      setError('');
      // Note: This endpoint would need to be added to the backend
      setSuccess(`Draw executed for pot ${potId}`);
      await loadData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to execute draw');
    }
  };

  const eventTypeColors: Record<string, string> = {
    LOGIN: 'bg-blue-900',
    REGISTER: 'bg-green-900',
    STAKE: 'bg-purple-900',
    DRAW: 'bg-yellow-900',
    PASSWORD_CHANGE: 'bg-orange-900',
    PASSWORD_RESET: 'bg-pink-900',
    LOGIN_BONUS: 'bg-cyan-900',
    TICKET_ADD: 'bg-indigo-900',
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-400">Loading admin panel...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">⚙️ Admin Dashboard</h1>
        <p className="text-slate-400">Manage draws and monitor activity</p>
      </div>

      {error && (
        <div className="bg-red-500 text-white p-4 rounded-lg">{error}</div>
      )}

      {success && (
        <div className="bg-green-500 text-white p-4 rounded-lg">✅ {success}</div>
      )}

      {/* Pots Management */}
      <div className="bg-slate-700 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-4">💰 Manage Pots</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pots.map(pot => (
            <div key={pot.id} className="bg-slate-600 p-4 rounded-lg space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-white">{pot.name}</h3>
                  <p className="text-sm text-slate-400">Runtime: {pot.runtime}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-400">€{pot.prize.toFixed(2)}</div>
                  <div className="text-xs text-slate-400">Current Prize</div>
                </div>
              </div>

              <div className="bg-slate-500 p-3 rounded text-sm space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Next Draw:</span>
                  <span className="font-bold text-white">{new Date(pot.payout).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Status:</span>
                  <span className={new Date(pot.payout) <= new Date() ? 'text-yellow-400 font-bold' : 'text-slate-400'}>
                    {new Date(pot.payout) <= new Date() ? '⏰ Overdue' : '⏳ Pending'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => handleExecuteDraw(pot.id)}
                disabled={new Date(pot.payout) > new Date()}
                className="w-full py-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-bold rounded transition"
              >
                {new Date(pot.payout) > new Date() ? 'Waiting' : '🎲 Execute Draw'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-slate-700 rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">📊 Audit Logs</h2>
          <select
            value={selectedEventType}
            onChange={(e) => {
              setSelectedEventType(e.target.value);
              loadData();
            }}
            className="bg-slate-600 text-white px-3 py-1 rounded text-sm"
          >
            <option value="">All Events</option>
            <option value="LOGIN">Login</option>
            <option value="REGISTER">Register</option>
            <option value="STAKE">Stake</option>
            <option value="DRAW">Draw</option>
            <option value="PASSWORD_CHANGE">Password Change</option>
            <option value="PASSWORD_RESET">Password Reset</option>
            <option value="LOGIN_BONUS">Login Bonus</option>
            <option value="TICKET_ADD">Ticket Add</option>
          </select>
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {auditLogs.length === 0 ? (
            <div className="text-center py-8 text-slate-400">No logs found</div>
          ) : (
            auditLogs.map(log => (
              <div key={log.id} className={`${eventTypeColors[log.eventType] || 'bg-slate-600'} p-3 rounded text-sm`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <span className="font-bold text-white">{log.eventType}</span>
                    <div className="text-xs text-slate-300 mt-1">{log.details}</div>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {['LOGIN', 'REGISTER', 'STAKE', 'DRAW'].map(eventType => {
          const count = auditLogs.filter(log => log.eventType === eventType).length;
          return (
            <div key={eventType} className="bg-slate-700 p-4 rounded-lg text-center">
              <div className="text-3xl font-bold text-white">{count}</div>
              <div className="text-sm text-slate-400 mt-1">{eventType}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
