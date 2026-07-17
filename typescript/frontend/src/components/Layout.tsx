import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <nav className="bg-slate-950 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
                🎰 AppGlückspot
              </Link>
              <div className="hidden md:flex gap-6">
                <NavLink to="/" label="Home" />
                <NavLink to="/stake" label="Stake" />
                <NavLink to="/winners" label="Winners" />
                <NavLink to="/admin" label="Admin" />
              </div>
            </div>

            <div className="flex items-center gap-4">
              {user && (
                <>
                  <div className="text-right">
                    <div className="text-sm font-medium text-slate-300">{user.name}</div>
                    <div className="text-xs text-slate-500">💰 {user.tickets.toFixed(2)} tickets</div>
                  </div>
                  <Link to="/profile" className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600 text-sm text-slate-200 transition">
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-sm text-white transition"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}

function NavLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="text-slate-300 hover:text-white transition font-medium"
    >
      {label}
    </Link>
  );
}
