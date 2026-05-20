import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy load pages
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const UploadReceipt = React.lazy(() => import('./pages/UploadReceipt'));
const ReceiptHistory = React.lazy(() => import('./pages/ReceiptHistory'));
const SearchQuery = React.lazy(() => import('./pages/SearchQuery'));
const InsightsPage = React.lazy(() => import('./pages/InsightsPage'));

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#e2e8f0',
              border: '1px solid rgba(99, 102, 241, 0.2)',
            },
          }}
        />
        <React.Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-surface-950">
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full border-4 border-primary-500/20 border-t-primary-500 animate-spin" />
                <p className="text-sm font-semibold text-surface-200/60 uppercase tracking-wider">
                  Loading App...
                </p>
              </div>
            </div>
          }
        >
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected SaaS Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="upload" element={<UploadReceipt />} />
              <Route path="receipts" element={<ReceiptHistory />} />
              <Route path="search" element={<SearchQuery />} />
              <Route path="insights" element={<InsightsPage />} />
            </Route>

            {/* Catch-all redirects to Dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </React.Suspense>
      </Router>
    </ErrorBoundary>
  );
};

export default App;
