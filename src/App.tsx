import { BrowserRouter, Routes, Route, Navigate, Outlet, useParams } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import HomePage from './pages/HomePage';
import DomainCatalogPage from './pages/DomainCatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import LoginPage from './pages/LoginPage';
import SearchResultsPage from './pages/SearchResultsPage';
import OkrionPage from './pages/OkrionPage';
import DragonSuitePage from './pages/DragonSuitePage';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminUsersPage from './pages/AdminUsersPage';
import { products } from './data/mockData';

const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'system-ui' }}>Loading...</div>;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <Outlet />;
};

const MainLayout = () => (
  <AppShell>
    <Outlet />
  </AppShell>
);

const DomainGuard = ({ children }: { children: React.ReactNode }) => {
  const { domainId } = useParams();
  const { canViewDomain } = useAuth();
  return domainId && canViewDomain(domainId) ? children : <Navigate to="/" replace />;
};

const ProductRoute = () => {
  const { productSlug } = useParams();
  const { canView } = useAuth();
  const product = products.find(p => p.slug === productSlug);
  if (!product || !canView(product.id)) return <Navigate to="/" replace />;
  if (productSlug === 'okrion') return <OkrionPage />;
  if (productSlug === 'dragonsuite') return <DragonSuitePage />;
  return <ProductDetailPage />;
};

const AdminGuard = ({ children }: { children: React.ReactNode }) => {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<SearchResultsPage />} />
              <Route path="/domain/:domainId" element={<DomainGuard><DomainCatalogPage /></DomainGuard>} />
              <Route path="/product/:productSlug" element={<ProductRoute />} />
              <Route path="/products/okrion" element={<OkrionPage />} />
              <Route path="/admin/users" element={<AdminGuard><AdminUsersPage /></AdminGuard>} />
              {/* Catch all redirect to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
