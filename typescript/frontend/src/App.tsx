import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth.store';
import { ToastContainer } from './components/ToastContainer';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import StakePage from './pages/StakePage';
import WinnersPage from './pages/WinnersPage';
import AdminPage from './pages/AdminPage';
import { AdminPaymentsPage } from './pages/AdminPaymentsPage';
import ProfilePage from './pages/ProfilePage';
import Layout from './components/Layout';

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {isAuthenticated ? (
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/stake" element={<StakePage />} />
            <Route path="/winners" element={<WinnersPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/payments" element={<AdminPaymentsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        ) : (
          <Route path="*" element={<Navigate to="/login" replace />} />
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
