import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WalletProvider } from './context/WalletContext';
import Navbar from './components/Navbar';
import Login from './components/Login';
import KYCSignup from './components/KYCSignup';
import Dashboard from './components/Dashboard';
import PortfolioView from './components/PortfolioView';
import Wallet from './components/Wallet';
import MarketsView from './components/MarketsView';
import IntradayTrading from './components/IntradayTrading';
import Profile from './components/Profile'; // ✅ ADDED
import { useEffect } from 'react';
import { seedAssets } from './utils/seedData';

/* =========================
   REACT QUERY CLIENT
========================= */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

/* =========================
   PROTECTED ROUTE
========================= */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

/* =========================
   APP CONTENT
========================= */
function AppContent() {
  const { user } = useAuth();

  useEffect(() => {
    seedAssets().catch(err =>
      console.error('Failed to seed assets:', err)
    );
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <Routes>
        {/* AUTH ROUTES */}
        <Route
          path="/"
          element={user ? <Navigate to="/dashboard" replace /> : <Login />}
        />
        <Route
          path="/login"
          element={user ? <Navigate to="/dashboard" replace /> : <Login />}
        />
        <Route
          path="/signup"
          element={user ? <Navigate to="/dashboard" replace /> : <KYCSignup />}
        />

        {/* PROTECTED ROUTES */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/portfolio"
          element={
            <ProtectedRoute>
              <PortfolioView />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wallet"
          element={
            <ProtectedRoute>
              <Wallet />
            </ProtectedRoute>
          }
        />

        <Route
          path="/markets"
          element={
            <ProtectedRoute>
              <MarketsView />
            </ProtectedRoute>
          }
        />

        <Route
          path="/intraday"
          element={
            <ProtectedRoute>
              <IntradayTrading />
            </ProtectedRoute>
          }
        />

        {/* ✅ PROFILE ROUTE */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

/* =========================
   APP ROOT
========================= */
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <WalletProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </WalletProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
