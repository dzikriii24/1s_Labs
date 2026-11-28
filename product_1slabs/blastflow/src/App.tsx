import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BlastFlowProvider } from './store/BlastFlowContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import {
  ClientCampaignsPage,
  ClientCampaignWizardPage,
  ClientContactsPage,
  ClientOverviewPage,
  ClientWhatsAppAccountsPage,
} from './pages/client/ClientCorePages';
import {
  ClientAnalyticsPage,
  ClientCreditsPage,
  ClientSettingsPage,
  ClientTemplatesPage,
  ClientTopUpPage,
} from './pages/client/ClientSecondaryPages';
import {
  AdminCampaignsPage,
  AdminDatabasesPage,
  AdminFinancialsPage,
  AdminOverviewPage,
  AdminSettingsPage,
  AdminUsersPage,
  AdminWhatsAppPage,
} from './pages/admin/AdminPages';
import {
  ProviderConnectionsPage,
  ProviderEarningsPage,
  ProviderOverviewPage,
  ProviderSettingsPage,
  ProviderWithdrawalsPage,
} from './pages/provider/ProviderPages';

const WithDashboard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <DashboardLayout>{children}</DashboardLayout>
);

export const App: React.FC = () => {
  return (
    <BlastFlowProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Client Dashboard Routes */}
          <Route
            path="/client/overview"
            element={
              <WithDashboard>
                <ClientOverviewPage />
              </WithDashboard>
            }
          />
          <Route
            path="/client/whatsapp-accounts"
            element={
              <WithDashboard>
                <ClientWhatsAppAccountsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/client/contacts"
            element={
              <WithDashboard>
                <ClientContactsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/client/campaigns"
            element={
              <WithDashboard>
                <ClientCampaignsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/client/campaigns/new"
            element={
              <WithDashboard>
                <ClientCampaignWizardPage />
              </WithDashboard>
            }
          />
          <Route
            path="/client/templates"
            element={
              <WithDashboard>
                <ClientTemplatesPage />
              </WithDashboard>
            }
          />
          <Route
            path="/client/credits"
            element={
              <WithDashboard>
                <ClientCreditsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/client/topup"
            element={
              <WithDashboard>
                <ClientTopUpPage />
              </WithDashboard>
            }
          />
          <Route
            path="/client/analytics"
            element={
              <WithDashboard>
                <ClientAnalyticsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/client/settings"
            element={
              <WithDashboard>
                <ClientSettingsPage />
              </WithDashboard>
            }
          />

          {/* Admin Dashboard Routes */}
          <Route
            path="/admin/overview"
            element={
              <WithDashboard>
                <AdminOverviewPage />
              </WithDashboard>
            }
          />
          <Route
            path="/admin/users"
            element={
              <WithDashboard>
                <AdminUsersPage />
              </WithDashboard>
            }
          />
          <Route
            path="/admin/whatsapp-accounts"
            element={
              <WithDashboard>
                <AdminWhatsAppPage />
              </WithDashboard>
            }
          />
          <Route
            path="/admin/databases"
            element={
              <WithDashboard>
                <AdminDatabasesPage />
              </WithDashboard>
            }
          />
          <Route
            path="/admin/campaigns"
            element={
              <WithDashboard>
                <AdminCampaignsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/admin/financials"
            element={
              <WithDashboard>
                <AdminFinancialsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <WithDashboard>
                <AdminSettingsPage />
              </WithDashboard>
            }
          />

          {/* WhatsApp Provider Dashboard Routes */}
          <Route
            path="/provider/overview"
            element={
              <WithDashboard>
                <ProviderOverviewPage />
              </WithDashboard>
            }
          />
          <Route
            path="/provider/connections"
            element={
              <WithDashboard>
                <ProviderConnectionsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/provider/earnings"
            element={
              <WithDashboard>
                <ProviderEarningsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/provider/withdrawals"
            element={
              <WithDashboard>
                <ProviderWithdrawalsPage />
              </WithDashboard>
            }
          />
          <Route
            path="/provider/settings"
            element={
              <WithDashboard>
                <ProviderSettingsPage />
              </WithDashboard>
            }
          />

          {/* Convenience Redirects */}
          <Route path="/client" element={<Navigate to="/client/overview" replace />} />
          <Route path="/admin" element={<Navigate to="/admin/overview" replace />} />
          <Route path="/provider" element={<Navigate to="/provider/overview" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </BlastFlowProvider>
  );
};

export default App;

