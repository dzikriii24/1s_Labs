import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { AnalysisDetailPage } from './pages/AnalysisDetailPage';
import { TechnologyPage } from './pages/TechnologyPage';
import { SecurityPage } from './pages/SecurityPage';
import { HistoryPage } from './pages/HistoryPage';
import { ExportPage } from './pages/ExportPage';
import { SettingsPage } from './pages/SettingsPage';
import { AccessIntelligencePage } from './pages/AccessIntelligencePage';
import { CredentialVaultPage } from './pages/CredentialVaultPage';
import { AccountManagementPage } from './pages/AccountManagementPage';
import { AccessAuditHistoryPage } from './pages/AccessAuditHistoryPage';
import { VulnerabilityScannerPage } from './pages/VulnerabilityScannerPage';
import { ExploitValidationLabPage } from './pages/ExploitValidationLabPage';
import { AssessmentHistoryPage } from './pages/AssessmentHistoryPage';
import { WordPressConnectionsPage } from './pages/WordPressConnectionsPage';
import { BacklinkCampaignsPage } from './pages/BacklinkCampaignsPage';
import { AutoPublishingPage } from './pages/AutoPublishingPage';
import { BacklinkMonitoringPage } from './pages/BacklinkMonitoringPage';
import { ActivityLogsPage } from './pages/ActivityLogsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-xs font-medium text-slate-500">
        Initializing WPScout by 1sLabs Workspace...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <DashboardLayout>{children}</DashboardLayout>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/discovery"
            element={
              <ProtectedRoute>
                <DiscoveryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/explorer"
            element={
              <ProtectedRoute>
                <ExplorerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analysis"
            element={
              <ProtectedRoute>
                <AnalysisDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/domains/:id"
            element={
              <ProtectedRoute>
                <AnalysisDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/technology"
            element={
              <ProtectedRoute>
                <TechnologyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/security"
            element={
              <ProtectedRoute>
                <SecurityPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/security/scanner"
            element={
              <ProtectedRoute>
                <VulnerabilityScannerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/security/lab"
            element={
              <ProtectedRoute>
                <ExploitValidationLabPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/security/history"
            element={
              <ProtectedRoute>
                <AssessmentHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backlinks/connections"
            element={
              <ProtectedRoute>
                <WordPressConnectionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backlinks/campaigns"
            element={
              <ProtectedRoute>
                <BacklinkCampaignsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backlinks/publishing"
            element={
              <ProtectedRoute>
                <AutoPublishingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/backlinks/monitoring"
            element={
              <ProtectedRoute>
                <BacklinkMonitoringPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/activity"
            element={
              <ProtectedRoute>
                <ActivityLogsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <HistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/export"
            element={
              <ProtectedRoute>
                <ExportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/access"
            element={
              <ProtectedRoute>
                <AccessIntelligencePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/access/vault"
            element={
              <ProtectedRoute>
                <CredentialVaultPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/access/accounts"
            element={
              <ProtectedRoute>
                <AccountManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/access/history"
            element={
              <ProtectedRoute>
                <AccessAuditHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;

