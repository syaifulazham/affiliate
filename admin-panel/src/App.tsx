import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { validateStoredTokens } from './utils/auth';
import { ToastProvider } from './components/Toast';
import AdminLayout from './components/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PrincipalsPage from './pages/PrincipalsPage';
import ProductsPage from './pages/ProductsPage';
import SimulationPage from './pages/SimulationPage';

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    // Validate tokens on mount
    if (isAuthenticated) {
      validateStoredTokens();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes with Layout */}
          <Route
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/principals" element={<PrincipalsPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/simulation/:productId" element={<SimulationPage />} />
            <Route path="/users" element={<div style={{padding: '2rem'}}>Users Page - Coming Soon</div>} />
            <Route path="/commissions" element={<div style={{padding: '2rem'}}>Commissions Page - Coming Soon</div>} />
            <Route path="/settings" element={<div style={{padding: '2rem'}}>Settings Page - Coming Soon</div>} />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
