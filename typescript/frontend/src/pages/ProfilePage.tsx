import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';
import { client } from '../api/client';
import { Friend, NotificationPreference } from '../types';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'friends' | 'notifications' | 'payments'>('profile');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Profile form
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  // Password form
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Friends
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendUserId, setFriendUserId] = useState('');
  const [friendsLoading, setFriendsLoading] = useState(false);

  // Notifications
  const [preferences, setPreferences] = useState<NotificationPreference | null>(null);
  const [prefsLoading, setPrefsLoading] = useState(false);

  // Payments
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);

  // Load friends and notification preferences
  useEffect(() => {
    if (activeTab === 'friends') {
      loadFriends();
    } else if (activeTab === 'notifications') {
      loadPreferences();
    } else if (activeTab === 'payments') {
      loadPaymentMethods();
    }
  }, [activeTab]);

  const loadPaymentMethods = async () => {
    try {
      setPaymentsLoading(true);
      const data = await client.getPaymentMethods();
      setPaymentMethods(data);
    } catch (err) {
      setError('Failed to load payment methods');
    } finally {
      setPaymentsLoading(false);
    }
  };

  const loadFriends = async () => {
    try {
      setFriendsLoading(true);
      const data = await client.get('/api/friends');
      setFriends(data);
    } catch (err) {
      setError('Failed to load friends');
    } finally {
      setFriendsLoading(false);
    }
  };

  const loadPreferences = async () => {
    try {
      setPrefsLoading(true);
      const data = await client.get('/api/notifications/preferences');
      setPreferences(data);
    } catch (err) {
      setError('Failed to load notification preferences');
    } finally {
      setPrefsLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const updated = await client.patch('/api/users/profile', { name, email });
      updateUser(updated);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await client.post('/api/users/change-password', { oldPassword, newPassword });
      setSuccess('Password changed successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendUserId) {
      setError('Please enter a user ID');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await client.post(`/api/friends/${friendUserId}/follow`);
      setSuccess('Friend added!');
      setFriendUserId('');
      setTimeout(() => setSuccess(''), 3000);
      loadFriends();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add friend');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFriend = async (friendId: number) => {
    if (!confirm('Remove this friend?')) return;

    try {
      setLoading(true);
      await client.delete(`/api/friends/${friendId}/unfollow`);
      setSuccess('Friend removed!');
      setTimeout(() => setSuccess(''), 3000);
      loadFriends();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to remove friend');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePreferences = async (updatedPrefs: Partial<NotificationPreference>) => {
    try {
      setPrefsLoading(true);
      const updated = await client.patch('/api/notifications/preferences', updatedPrefs);
      setPreferences(updated);
      setSuccess('Preferences updated!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to update preferences');
    } finally {
      setPrefsLoading(false);
    }
  };

  const handleConnectPayPal = async () => {
    try {
      const { authUrl } = await client.getPayPalAuthUrl();
      window.location.href = authUrl;
    } catch (err: any) {
      setError('Failed to connect PayPal');
    }
  };

  const handleConnectStripe = async () => {
    try {
      const { authUrl } = await client.getStripeAuthUrl();
      window.location.href = authUrl;
    } catch (err: any) {
      setError('Failed to connect Stripe');
    }
  };

  const handleDisconnect = async (methodId: number) => {
    if (!confirm('Disconnect this payment method?')) return;

    try {
      setLoading(true);
      await client.disconnectPaymentMethod(methodId);
      setSuccess('Payment method disconnected');
      setTimeout(() => setSuccess(''), 3000);
      loadPaymentMethods();
    } catch (err: any) {
      setError('Failed to disconnect');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return <div className="text-center py-12 text-slate-400">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">👤 My Profile</h1>
        <p className="text-slate-400">Manage your account settings</p>
      </div>

      {error && (
        <div className="bg-red-500 text-white p-4 rounded-lg">{error}</div>
      )}

      {success && (
        <div className="bg-green-500 text-white p-4 rounded-lg">✅ {success}</div>
      )}

      {/* User Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-600 to-green-700 p-6 rounded-lg text-center text-white">
          <div className="text-3xl font-bold">💰</div>
          <div className="text-lg font-bold mt-2">{user.tickets.toFixed(2)}</div>
          <div className="text-sm text-green-100">Tickets</div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-lg text-center text-white">
          <div className="text-3xl font-bold">🔥</div>
          <div className="text-lg font-bold mt-2">{user.consecutiveLoginDays}</div>
          <div className="text-sm text-blue-100">Login Streak</div>
        </div>

        <div className="bg-gradient-to-br from-purple-600 to-purple-700 p-6 rounded-lg text-center text-white">
          <div className="text-3xl font-bold">📹</div>
          <div className="text-lg font-bold mt-2">{user.videoStreakCount}</div>
          <div className="text-sm text-purple-100">Video Streak</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-700 overflow-x-auto">
        {['profile', 'password', 'payments', 'friends', 'notifications'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 font-bold transition whitespace-nowrap ${
              activeTab === tab
                ? 'text-white border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            {tab === 'profile' && '👤 Profile Info'}
            {tab === 'password' && '🔐 Password'}
            {tab === 'payments' && `💳 Payments (${paymentMethods.length})`}
            {tab === 'friends' && `👥 Friends (${friends.length})`}
            {tab === 'notifications' && '🔔 Notifications'}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <form onSubmit={handleUpdateProfile} className="bg-slate-700 p-6 rounded-lg space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-600 text-white px-4 py-2 rounded border border-slate-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-600 text-white px-4 py-2 rounded border border-slate-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white font-bold rounded-lg transition"
          >
            {loading ? 'Updating...' : 'Update Profile'}
          </button>
        </form>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <form onSubmit={handleChangePassword} className="bg-slate-700 p-6 rounded-lg space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Current Password</label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full bg-slate-600 text-white px-4 py-2 rounded border border-slate-500 focus:border-blue-500 outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-slate-600 text-white px-4 py-2 rounded border border-slate-500 focus:border-blue-500 outline-none transition"
              required
            />
            <div className="text-xs text-slate-400 mt-2">
              ✓ 8+ characters · 1 uppercase · 1 lowercase · 1 digit · 1 special char (!@#$%^&*)
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-slate-600 text-white px-4 py-2 rounded border border-slate-500 focus:border-blue-500 outline-none transition"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white font-bold rounded-lg transition"
          >
            {loading ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      )}

      {/* Friends Tab */}
      {activeTab === 'friends' && (
        <div className="space-y-4">
          <form onSubmit={handleAddFriend} className="bg-slate-700 p-6 rounded-lg space-y-4">
            <h3 className="text-lg font-bold text-white">Add Friend</h3>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">User ID</label>
              <input
                type="number"
                value={friendUserId}
                onChange={(e) => setFriendUserId(e.target.value)}
                className="w-full bg-slate-600 text-white px-4 py-2 rounded border border-slate-500 focus:border-blue-500 outline-none transition"
                placeholder="Enter friend's user ID"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white font-bold rounded-lg transition"
            >
              {loading ? 'Adding...' : '➕ Add Friend'}
            </button>
          </form>

          {friendsLoading ? (
            <div className="text-center text-slate-400">Loading friends...</div>
          ) : friends.length === 0 ? (
            <div className="text-center text-slate-400">No friends yet. Add your first friend! 👆</div>
          ) : (
            <div className="space-y-3">
              {friends.map((friend) => (
                <div key={friend.id} className="bg-slate-700 p-4 rounded-lg flex justify-between items-center">
                  <div className="text-white">
                    <div className="font-bold">{friend.friend?.name || 'Unknown'}</div>
                    <div className="text-xs text-slate-400">ID: {friend.friendId}</div>
                  </div>
                  <button
                    onClick={() => handleRemoveFriend(friend.id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition"
                  >
                    ❌ Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && preferences && (
        <div className="space-y-4">
          {prefsLoading ? (
            <div className="text-center text-slate-400">Loading preferences...</div>
          ) : (
            <>
              {/* Lottery */}
              <div className="bg-slate-700 p-6 rounded-lg space-y-4">
                <h3 className="text-lg font-bold text-white">🎰 Lottery</h3>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.lotteryDrawStarting}
                    onChange={(e) => handleUpdatePreferences({ lotteryDrawStarting: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">Draw starting (5 min before)</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.lotteryWinner}
                    onChange={(e) => handleUpdatePreferences({ lotteryWinner: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">Winner announcement</span>
                </label>
              </div>

              {/* Account */}
              <div className="bg-slate-700 p-6 rounded-lg space-y-4">
                <h3 className="text-lg font-bold text-white">💳 Account</h3>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.accountWithdrawalApproved}
                    onChange={(e) => handleUpdatePreferences({ accountWithdrawalApproved: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">Withdrawal approved</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.accountWithdrawalCompleted}
                    onChange={(e) => handleUpdatePreferences({ accountWithdrawalCompleted: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">Withdrawal completed</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.accountWithdrawalFailed}
                    onChange={(e) => handleUpdatePreferences({ accountWithdrawalFailed: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">Withdrawal failed</span>
                </label>
              </div>

              {/* Social */}
              <div className="bg-slate-700 p-6 rounded-lg space-y-4">
                <h3 className="text-lg font-bold text-white">👥 Social</h3>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.socialFriendWon}
                    onChange={(e) => handleUpdatePreferences({ socialFriendWon: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">Friend won</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.socialPositionChanged}
                    onChange={(e) => handleUpdatePreferences({ socialPositionChanged: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">Leaderboard position changed</span>
                </label>
              </div>

              {/* Other */}
              <div className="bg-slate-700 p-6 rounded-lg space-y-4">
                <h3 className="text-lg font-bold text-white">📢 Other</h3>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.promotions}
                    onChange={(e) => handleUpdatePreferences({ promotions: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">Promotions & offers</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.systemAlerts}
                    onChange={(e) => handleUpdatePreferences({ systemAlerts: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-300">System alerts & maintenance</span>
                </label>
              </div>
            </>
          )}
        </div>
      )}

      {/* Payments Tab */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="bg-slate-700 p-6 rounded-lg space-y-4">
            <h3 className="text-lg font-bold text-white mb-4">Connect Payment Methods</h3>

            {paymentsLoading ? (
              <div className="text-center text-slate-400">Loading...</div>
            ) : (
              <>
                {/* PayPal */}
                <div className="border border-slate-600 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h4 className="font-bold text-white">PayPal</h4>
                      <p className="text-sm text-slate-400">Fee: 2.5%</p>
                    </div>
                    {paymentMethods.some((m) => m.type === 'PAYPAL') ? (
                      <div className="flex items-center gap-2">
                        <span className="text-green-400 text-sm font-bold">✅ Connected</span>
                        <button
                          onClick={() => {
                            const pm = paymentMethods.find((m) => m.type === 'PAYPAL');
                            if (pm) handleDisconnect(pm.id);
                          }}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                        >
                          Disconnect
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={handleConnectPayPal}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition"
                      >
                        Connect PayPal
                      </button>
                    )}
                  </div>
                  {paymentMethods.find((m) => m.type === 'PAYPAL') && (
                    <p className="text-xs text-slate-400">
                      {paymentMethods.find((m) => m.type === 'PAYPAL')?.displayName}
                    </p>
                  )}
                </div>

                {/* Stripe */}
                <div className="border border-slate-600 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h4 className="font-bold text-white">Stripe (Bank Account)</h4>
                      <p className="text-sm text-slate-400">Fee: 1.5%</p>
                    </div>
                    {paymentMethods.some((m) => m.type === 'STRIPE') ? (
                      <div className="flex items-center gap-2">
                        <span className="text-green-400 text-sm font-bold">✅ Connected</span>
                        <button
                          onClick={() => {
                            const pm = paymentMethods.find((m) => m.type === 'STRIPE');
                            if (pm) handleDisconnect(pm.id);
                          }}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                        >
                          Disconnect
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={handleConnectStripe}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition"
                      >
                        Connect Stripe
                      </button>
                    )}
                  </div>
                  {paymentMethods.find((m) => m.type === 'STRIPE') && (
                    <p className="text-xs text-slate-400">
                      {paymentMethods.find((m) => m.type === 'STRIPE')?.displayName}
                    </p>
                  )}
                </div>

                <div className="bg-blue-900 border border-blue-700 p-4 rounded text-sm text-blue-100">
                  <p className="font-bold mb-2">💡 Auto-Approval</p>
                  <p>
                    Wenn du dein Payment Method verbindest, werden deine Withdrawals sofort genehmigt und
                    verarbeitet. Keine Wartezeit! ⚡
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition"
      >
        🚪 Logout
      </button>

      {/* Account Info */}
      <div className="bg-slate-700 p-4 rounded-lg text-sm text-slate-400 space-y-1">
        <div>Joined: {new Date(user.createdAt).toLocaleDateString()}</div>
        <div>Last Login: {user.lastLoginDate ? new Date(user.lastLoginDate).toLocaleString() : 'Never'}</div>
        <div>Account Status: {user.active ? '✅ Active' : '❌ Inactive'}</div>
      </div>
    </div>
  );
}
