import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SettingsProvider, useCms } from './contexts/SettingsContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryDetailPage } from './pages/CategoryDetailPage';
import { BrandsPage } from './pages/BrandsPage';
import { BrandDetailPage } from './pages/BrandDetailPage';
import { ClubsPage } from './pages/ClubsPage';
import { ClubDetailPage } from './pages/ClubDetailPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { CollectionDetailPage } from './pages/CollectionDetailPage';
import { SearchPage } from './pages/SearchPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { CustomPage } from './pages/CustomPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PageLoadingState } from './components/LoadingState';

const AdminApp = lazy(() => import('./admin/AdminApp'));
const PricingPage = lazy(() => import('./pages/PricingPage'));

function FeatureRoute({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  if (!enabled) return <NotFoundPage />;
  return <>{children}</>;
}

function PublicRoutes() {
  const { features } = useCms();
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/categories" element={<FeatureRoute enabled={features.categories_directory_enabled !== false}><CategoriesPage /></FeatureRoute>} />
        <Route path="/category/:slug" element={<FeatureRoute enabled={features.categories_directory_enabled !== false}><CategoryDetailPage /></FeatureRoute>} />
        <Route path="/brands" element={<FeatureRoute enabled={features.brands_directory_enabled !== false}><BrandsPage /></FeatureRoute>} />
        <Route path="/brand/:slug" element={<FeatureRoute enabled={features.brands_directory_enabled !== false}><BrandDetailPage /></FeatureRoute>} />
        <Route path="/clubs" element={<FeatureRoute enabled={features.clubs_directory_enabled !== false}><ClubsPage /></FeatureRoute>} />
        <Route path="/clubs/:slug" element={<FeatureRoute enabled={features.clubs_directory_enabled !== false}><ClubDetailPage /></FeatureRoute>} />
        <Route path="/collections" element={<FeatureRoute enabled={features.collections_directory_enabled !== false}><CollectionsPage /></FeatureRoute>} />
        <Route path="/collections/:slug" element={<FeatureRoute enabled={features.collections_directory_enabled !== false}><CollectionDetailPage /></FeatureRoute>} />
        <Route path="/search" element={<FeatureRoute enabled={features.search_enabled !== false}><SearchPage /></FeatureRoute>} />
        <Route path="/about" element={<FeatureRoute enabled={features.about_page_enabled !== false}><AboutPage /></FeatureRoute>} />
        <Route path="/contact" element={<FeatureRoute enabled={features.contact_page_enabled !== false}><ContactPage /></FeatureRoute>} />
        <Route path="/page/:slug" element={<CustomPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<PageLoadingState />}>
                <AdminApp />
              </Suspense>
            }
          />
          <Route
            path="/pricing"
            element={
              <Suspense fallback={<PageLoadingState />}>
                <PricingPage />
              </Suspense>
            }
          />
          <Route path="*" element={<PublicRoutes />} />
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  );
}
export default App;
