import { useEffect, useState } from 'react';
import { client } from '../api/client';

interface Withdrawal {
  id: number;
  userId: number;
  amount: number;
  netAmount: number;
  feeAmount: number;
  feePercentage: number;
  status: string;
  paymentType: string;
  paymentMethod: {
    displayName: string;
  };
  user: {
    name: string;
    email: string;
  };
  requestedAt: string;
}

/** Postgres returns DECIMAL columns as strings — never call toFixed on them raw. */
const eur = (value: number | string) => Number(value ?? 0).toFixed(2);

export function AdminPaymentsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [filter, setFilter] = useState<string>('PENDING');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    loadWithdrawals();
  }, [filter]);

  const describe = (err: any, fallback: string) => {
    if (err?.response?.status === 403) {
      return 'This account is not an administrator.';
    }
    return err?.response?.data?.message || fallback;
  };

  const loadWithdrawals = async () => {
    try {
      setLoading(true);
      setError('');
      setWithdrawals(await client.getAdminWithdrawals(filter));
    } catch (err) {
      setWithdrawals([]);
      setError(describe(err, 'Could not load withdrawals.'));
    } finally {
      setLoading(false);
    }
  };

  /**
   * Approving moves real money, so the list is only refreshed after the
   * backend confirms. A failure must never read as success.
   */
  const decide = async (id: number, action: 'approve' | 'reject') => {
    const verb = action === 'approve' ? 'Approve' : 'Reject';
    if (!confirm(`${verb} withdrawal #${id}?`)) return;

    try {
      setBusyId(id);
      setError('');
      setNotice('');

      if (action === 'approve') {
        await client.approveWithdrawal(id);
      } else {
        await client.rejectWithdrawal(id);
      }

      setNotice(`Withdrawal #${id} ${action === 'approve' ? 'approved' : 'rejected'}.`);
      await loadWithdrawals();
    } catch (err) {
      setError(describe(err, `Could not ${action} withdrawal #${id}.`));
    } finally {
      setBusyId(null);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-600',
      APPROVED: 'bg-blue-600',
      PROCESSING: 'bg-purple-600',
      COMPLETED: 'bg-green-600',
      FAILED: 'bg-red-600',
      CANCELLED: 'bg-slate-600',
    };
    return colors[status] || 'bg-slate-600';
  };

  return (
    <div className="min-h-screen bg-slate-900 p-4 overflow-auto">
      <h2 className="text-2xl font-bold text-white mb-4">💳 Withdrawal Approvals</h2>

      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-200 p-3 rounded mb-4">
          {error}
        </div>
      )}
      {notice && (
        <div className="bg-green-900/50 border border-green-700 text-green-200 p-3 rounded mb-4">
          {notice}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {['PENDING', 'APPROVED', 'COMPLETED', 'FAILED'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3 py-2 rounded font-bold transition ${
              filter === status ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Withdrawals List */}
      <div className="space-y-3">
        {loading ? (
          <p className="text-slate-400 text-center">Loading...</p>
        ) : withdrawals.length === 0 ? (
          <p className="text-slate-400 text-center">No withdrawals</p>
        ) : (
          withdrawals.map((withdrawal) => (
            <div key={withdrawal.id} className="bg-slate-800 p-4 rounded-lg">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-white font-bold">{withdrawal.user?.name}</p>
                  <p className="text-sm text-slate-400">{withdrawal.user?.email}</p>
                </div>
                <div className={`px-3 py-1 rounded ${getStatusColor(withdrawal.status)}`}>
                  <p className="text-white text-xs font-bold">{withdrawal.status}</p>
                </div>
              </div>

              <div className="bg-slate-700 p-3 rounded space-y-2 mb-4">
                <div className="flex justify-between">
                  <p className="text-slate-400">Amount</p>
                  <p className="text-white font-bold">€{eur(withdrawal.amount)}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-slate-400">Fee ({withdrawal.feePercentage}%)</p>
                  <p className="text-red-400">-€{eur(withdrawal.feeAmount)}</p>
                </div>
                <div className="border-t border-slate-600 pt-2 flex justify-between">
                  <p className="text-slate-300 font-bold">Net</p>
                  <p className="text-green-400 font-bold">€{eur(withdrawal.netAmount)}</p>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-sm text-slate-400 mb-1">Payment Method</p>
                <p className="text-white">
                  {withdrawal.paymentType}: {withdrawal.paymentMethod?.displayName}
                </p>
              </div>

              <p className="text-xs text-slate-500 mb-3">
                Requested: {new Date(withdrawal.requestedAt).toLocaleString()}
              </p>

              {withdrawal.status === 'PENDING' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => decide(withdrawal.id, 'approve')}
                    disabled={busyId === withdrawal.id}
                    className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 p-2 rounded text-white font-bold transition"
                  >
                    ✅ Approve
                  </button>
                  <button
                    onClick={() => decide(withdrawal.id, 'reject')}
                    disabled={busyId === withdrawal.id}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 p-2 rounded text-white font-bold transition"
                  >
                    ❌ Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
