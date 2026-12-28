import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './components/AdminContext';
import { AdminLoading, SectionCard, ToastProvider } from './components/AdminUI';
import { AdminLayout } from './AdminLayout';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ProductsAdminPage } from './pages/ProductsAdminPage';
import { ProductEditorPage } from './pages/ProductEditorPage';
import { CategoriesAdminPage } from './pages/CategoriesAdminPage';
import { BrandsAdminPage } from './pages/BrandsAdminPage';
import { CollectionsAdminPage } from './pages/CollectionsAdminPage';
import { AttributesAdminPage } from './pages/AttributesAdminPage';
import { VariantsAdminPage } from './pages/VariantsAdminPage';
import { SizeChartsAdminPage } from './pages/SizeChartsAdminPage';
import { MasterDataPage } from './pages/MasterDataPage';
import { ContentStudioPage } from './pages/ContentStudioPage';
import { ThemeAppearancePage } from './pages/ThemeAppearancePage';
import { ProductCardSettingsPage } from './pages/ProductCardSettingsPage';
import { FooterAdminPage } from './pages/FooterAdminPage';
import { IdentitySettingsPage } from './pages/IdentitySettingsPage';
import { ContactSettingsPage } from './pages/ContactSettingsPage';
import { CatalogSettingsPage } from './pages/CatalogSettingsPage';
import { SeoSettingsPage } from './pages/SeoSettingsPage';
import { FeaturesSettingsPage } from './pages/FeaturesSettingsPage';
import { RevisionsAdminPage } from './pages/RevisionsAdminPage';
import { ProfileSecurityPage } from './pages/ProfileSecurityPage';
import { UsersAdminPage } from './pages/UsersAdminPage';
import { ActivityLogsPage } from './pages/ActivityLogsPage';

function RequirePermission({ perm, children }: { perm?: string; children: ReactNode }) {
  const { can } = useAdminAuth();
  if (perm && !can(perm)) {
    return (
      <SectionCard title="Access Restricted">
        <p className="text-xs text-[#737373]">
          Your administrator role does not have permission to access this module.
        </p>
      </SectionCard>
    );
  }
  return <>{children}</>;
}

function ProtectedAdminRoutes() {
  const { user, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <AdminLoading label="Verifying administrator session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return (
    <AdminLayout>
      <Routes>
        <Route index element={<AdminDashboardPage />} />

        {/* Catalog */}
        <Route path="products" element={<RequirePermission perm="products"><ProductsAdminPage /></RequirePermission>} />
        <Route path="products/new" element={<RequirePermission perm="products"><ProductEditorPage /></RequirePermission>} />
        <Route path="products/:id" element={<RequirePermission perm="products"><ProductEditorPage /></RequirePermission>} />
        <Route path="categories" element={<RequirePermission perm="categories"><CategoriesAdminPage /></RequirePermission>} />
        <Route path="brands" element={<RequirePermission perm="brands"><BrandsAdminPage /></RequirePermission>} />
        <Route path="collections" element={<RequirePermission perm="collections"><CollectionsAdminPage /></RequirePermission>} />
        <Route path="clubs" element={<RequirePermission perm="collections"><CollectionsAdminPage /></RequirePermission>} />
        <Route path="attributes" element={<RequirePermission perm="attributes"><AttributesAdminPage /></RequirePermission>} />
        <Route path="variants" element={<RequirePermission perm="products"><VariantsAdminPage /></RequirePermission>} />
        <Route path="size-charts" element={<RequirePermission perm="size_charts"><SizeChartsAdminPage /></RequirePermission>} />
        <Route path="masters" element={<RequirePermission perm="products"><MasterDataPage /></RequirePermission>} />
        <Route path="media" element={<RequirePermission perm="media"><ContentStudioPage defaultTab="media" /></RequirePermission>} />

        {/* Unified Visual Content & Page Studio */}
        <Route path="pages" element={<RequirePermission perm="pages"><ContentStudioPage defaultTab="sections" /></RequirePermission>} />
        <Route path="homepage" element={<RequirePermission perm="homepage"><ContentStudioPage defaultTab="sections" /></RequirePermission>} />
        <Route path="navigation" element={<RequirePermission perm="navigation"><ContentStudioPage defaultTab="nav" /></RequirePermission>} />
        <Route path="banners" element={<RequirePermission perm="banners"><ContentStudioPage defaultTab="banners" /></RequirePermission>} />
        <Route path="footer" element={<RequirePermission perm="footer"><FooterAdminPage /></RequirePermission>} />
        <Route path="appearance" element={<RequirePermission perm="theme"><ThemeAppearancePage /></RequirePermission>} />
        <Route path="appearance/product-cards" element={<RequirePermission perm="product_cards"><ProductCardSettingsPage /></RequirePermission>} />

        {/* Settings & System */}
        <Route path="settings/identity" element={<RequirePermission perm="identity"><IdentitySettingsPage /></RequirePermission>} />
        <Route path="settings/contact" element={<RequirePermission perm="contact"><ContactSettingsPage /></RequirePermission>} />
        <Route path="settings/catalog" element={<RequirePermission perm="catalog_settings"><CatalogSettingsPage /></RequirePermission>} />
        <Route path="settings/seo" element={<RequirePermission perm="seo"><SeoSettingsPage /></RequirePermission>} />
        <Route path="settings/features" element={<RequirePermission perm="features"><FeaturesSettingsPage /></RequirePermission>} />
        <Route path="revisions" element={<RequirePermission perm="publish"><RevisionsAdminPage /></RequirePermission>} />
        <Route path="users" element={<RequirePermission perm="users"><UsersAdminPage /></RequirePermission>} />
        <Route path="profile" element={<ProfileSecurityPage mode="profile" />} />
        <Route path="settings/security" element={<RequirePermission perm="users"><ProfileSecurityPage mode="security" /></RequirePermission>} />
        <Route path="activity" element={<RequirePermission perm="activity"><ActivityLogsPage /></RequirePermission>} />

        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  );
}

export default function AdminApp() {
  return (
    <ToastProvider>
      <AdminAuthProvider>
        <Routes>
          <Route path="login" element={<AdminLoginPage />} />
          <Route path="*" element={<ProtectedAdminRoutes />} />
        </Routes>
      </AdminAuthProvider>
    </ToastProvider>
  );
}
