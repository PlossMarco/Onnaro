import React, { useEffect, useState } from 'react';
import { apiClient } from '../api/client';

interface ReferralInfo {
  referralCode: string;
  referralLink: string;
  totalReferrals: number;
  pendingRewards: number;
  completedRewards: number;
}

export const ReferralCard: React.FC = () => {
  const [referralInfo, setReferralInfo] = useState<ReferralInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadReferralInfo();
  }, []);

  const loadReferralInfo = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/referrals/info');
      setReferralInfo(response);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load referral info');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareVia = (platform: string) => {
    if (!referralInfo) return;

    const text = `Join me in AppGlückspot! Use my referral link and we both get rewards! ${referralInfo.referralLink}`;
    const encoded = encodeURIComponent(text);

    const urls: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encoded}`,
      telegram: `https://t.me/share/url?url=${encoded}`,
      twitter: `https://twitter.com/intent/tweet?text=${encoded}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${referralInfo.referralLink}`,
      email: `mailto:?body=${encoded}`,
    };

    if (urls[platform]) {
      window.open(urls[platform], '_blank', 'width=500,height=500');
    }
  };

  if (loading) {
    return <div className="p-6 bg-white rounded-lg shadow text-center">Loading...</div>;
  }

  if (error) {
    return <div className="p-6 bg-red-50 rounded-lg shadow text-red-700">{error}</div>;
  }

  if (!referralInfo) {
    return null;
  }

  return (
    <div className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg shadow-md">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">🎁 Referral Program</h3>

      {/* Referral Code Section */}
      <div className="mb-6 p-4 bg-white rounded-lg border border-purple-200">
        <p className="text-sm text-gray-600 mb-2">Your Referral Code</p>
        <div className="flex items-center gap-3">
          <code className="text-2xl font-mono font-bold text-purple-600">
            {referralInfo.referralCode}
          </code>
          <button
            onClick={() => copyToClipboard(referralInfo.referralCode)}
            className="px-3 py-2 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition text-sm"
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Referral Link Section */}
      <div className="mb-6 p-4 bg-white rounded-lg border border-blue-200">
        <p className="text-sm text-gray-600 mb-2">Share Your Link</p>
        <div className="flex items-center gap-2 mb-3">
          <input
            type="text"
            readOnly
            value={referralInfo.referralLink}
            className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded text-gray-600"
          />
          <button
            onClick={() => copyToClipboard(referralInfo.referralLink)}
            className="px-3 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition text-sm"
          >
            {copied ? '✓' : 'Copy'}
          </button>
        </div>

        {/* Share Buttons */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => shareVia('whatsapp')}
            className="px-3 py-2 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition"
            title="Share on WhatsApp"
          >
            💬 WhatsApp
          </button>
          <button
            onClick={() => shareVia('telegram')}
            className="px-3 py-2 bg-blue-400 text-white rounded text-sm hover:bg-blue-500 transition"
            title="Share on Telegram"
          >
            ✈️ Telegram
          </button>
          <button
            onClick={() => shareVia('twitter')}
            className="px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition"
            title="Share on Twitter"
          >
            𝕏 Twitter
          </button>
          <button
            onClick={() => shareVia('email')}
            className="px-3 py-2 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 transition"
            title="Share via Email"
          >
            📧 Email
          </button>
        </div>
      </div>

      {/* Rewards Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-lg text-center border-l-4 border-purple-400">
          <p className="text-2xl font-bold text-purple-600">{referralInfo.totalReferrals}</p>
          <p className="text-sm text-gray-600">Total Referrals</p>
        </div>
        <div className="p-4 bg-white rounded-lg text-center border-l-4 border-yellow-400">
          <p className="text-2xl font-bold text-yellow-600">{referralInfo.pendingRewards}</p>
          <p className="text-sm text-gray-600">Pending Rewards</p>
        </div>
        <div className="p-4 bg-white rounded-lg text-center border-l-4 border-green-400">
          <p className="text-2xl font-bold text-green-600">{referralInfo.completedRewards}</p>
          <p className="text-sm text-gray-600">Completed Rewards</p>
        </div>
      </div>

      {/* How It Works */}
      <div className="mt-6 p-4 bg-white rounded-lg border-l-4 border-blue-400">
        <h4 className="font-semibold text-gray-800 mb-3">📋 How It Works (60/40 Revenue Share)</h4>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-purple-600 font-bold">1.</span>
            <span>Share your referral code or link with friends</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 font-bold">2.</span>
            <span>They sign up → you become instant friends ✓</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 font-bold">3.</span>
            <span><strong>Fully watch 100 ads</strong> + spend <strong>1 hour</strong> in app</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 font-bold">4.</span>
            <span>You get <strong>60% of ad-revenue</strong> as tickets 🎉</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 text-xs">💡</span>
            <span className="text-xs text-gray-500">100 fully-watched ads ≈ €0.60 revenue → You earn €0.36 ≈ 5 tickets</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
