import { useEffect, useState } from 'react';

interface Withdrawal {
  id: number;
  userId: number;
  amount: number;
  netAmount: number;
  feeAmount: number;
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

export function AdminPaymentsPage() {
  const [withdrawals] = useState<Withdrawal[]>([]);
  const [filter, setFilter] = useState<string>('PENDING');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWithdrawals();
  }, [filter]);

  const loadWithdrawals = async () => {
    try {
      setLoading(true);
      // const data = await client.get(`/admin/withdrawals?status=${filter}`);
      // setWithdrawals(data);
    } catch (error) {
      alert('Failed to load withdrawals');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!confirm('Approve this withdrawal?')) return;
    try {
      // await client.post(`/admin/withdrawals/${id}/approve`);
      alert('Withdrawal approved!');
      await loadWithdrawals();
    } catch (error) {
      alert('Failed to approve withdrawal');
    }
  };

  const handleReject = async () => {
    if (!confirm('Reject this withdrawal?')) return;
    try {
      // await client.post(`/admin/withdrawals/${id}/reject`);
      alert('Withdrawal rejected!');
      await loadWithdrawals();
    } catch (error) {
      alert('Failed to reject withdrawal');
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
                  <p className="text-white font-bold">{withdrawal.user.name}</p>
                  <p className="text-sm text-slate-400">{withdrawal.user.email}</p>
                </div>
                <div className={`px-3 py-1 rounded ${getStatusColor(withdrawal.status)}`}>
                  <p className="text-white text-xs font-bold">{withdrawal.status}</p>
                </div>
              </div>

              <div className="bg-slate-700 p-3 rounded space-y-2 mb-4">
                <div className="flex justify-between">
                  <p className="text-slate-400">Amount</p>
                  <p className="text-white font-bold">€{withdrawal.amount.toFixed(2)}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-slate-400">Fee ({withdrawal.feeAmount}%)</p>
                  <p className="text-red-400">-€{withdrawal.feeAmount.toFixed(2)}</p>
                </div>
                <div className="border-t border-slate-600 pt-2 flex justify-between">
                  <p className="text-slate-300 font-bold">Net</p>
                  <p className="text-green-400 font-bold">€{withdrawal.netAmount.toFixed(2)}</p>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-sm text-slate-400 mb-1">Payment Method</p>
                <p className="text-white">
                  {withdrawal.paymentType}: {withdrawal.paymentMethod.displayName}
                </p>
              </div>

              <p className="text-xs text-slate-500 mb-3">
                Requested: {new Date(withdrawal.requestedAt).toLocaleString()}
              </p>

              {withdrawal.status === 'PENDING' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove()}
                    className="flex-1 bg-green-600 hover:bg-green-700 p-2 rounded text-white font-bold transition"
                  >
                    ✅ Approve
                  </button>
                  <button
                    onClick={() => handleReject()}
                    className="flex-1 bg-red-600 hover:bg-red-700 p-2 rounded text-white font-bold transition"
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
