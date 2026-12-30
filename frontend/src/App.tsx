import { Suspense, lazy, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CartProvider } from './contexts/CartContext';
import { HomePage } from './pages/HomePage';
import { SplashScreen } from './components/SplashScreen';

const MenuPage = lazy(() => import('./pages/MenuPage').then(m => ({ default: m.MenuPage })));
const DishPage = lazy(() => import('./pages/DishPage').then(m => ({ default: m.DishPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then(m => ({ default: m.CheckoutPage })));
const TrackPage = lazy(() => import('./pages/TrackPage').then(m => ({ default: m.TrackPage })));
const ReservationPage = lazy(() => import('./pages/ReservationPage').then(m => ({ default: m.ReservationPage })));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));
const AdminLayout = lazy(() => import('./layouts/AdminLayout').then(m => ({ default: m.AdminLayout })));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage').then(m => ({ default: m.AdminOrdersPage })));
const AdminDishesPage = lazy(() => import('./pages/admin/AdminDishesPage').then(m => ({ default: m.AdminDishesPage })));
const AdminBannersPage = lazy(() => import('./pages/admin/AdminBannersPage').then(m => ({ default: m.AdminBannersPage })));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage })));
const AdminStatsPage = lazy(() => import('./pages/admin/AdminStatsPage').then(m => ({ default: m.AdminStatsPage })));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage').then(m => ({ default: m.AdminCategoriesPage })));
const AdminReservationsPage = lazy(() => import('./pages/admin/AdminReservationsPage').then(m => ({ default: m.AdminReservationsPage })));
const AdminReviewsPage = lazy(() => import('./pages/admin/AdminReviewsPage').then(m => ({ default: m.AdminReviewsPage })));
const AdminDeliveryPage = lazy(() => import('./pages/admin/AdminDeliveryPage').then(m => ({ default: m.AdminDeliveryPage })));
const DeliveryLoginPage = lazy(() => import('./pages/delivery/DeliveryLoginPage').then(m => ({ default: m.DeliveryLoginPage })));
const DeliveryLayout = lazy(() => import('./pages/delivery/DeliveryLayout').then(m => ({ default: m.DeliveryLayout })));
const DeliveryDashboardPage = lazy(() => import('./pages/delivery/DeliveryDashboardPage').then(m => ({ default: m.DeliveryDashboardPage })));
const DeliveryOrderPage = lazy(() => import('./pages/delivery/DeliveryOrderPage').then(m => ({ default: m.DeliveryOrderPage })));

function Loading() {
  return <div style={{minHeight:'50vh',display:'grid',placeItems:'center'}}><div style={{width:36,height:36,border:'3px solid #eee6c8',borderTopColor:'#d4a017',borderRadius:'50%',animation:'sa-spin .8s linear infinite'}} /><style>{`@keyframes sa-spin{to{transform:rotate(360deg)}}`}</style></div>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); }, [pathname]);
  return null;
}

function AppRoutes() {
  const location = useLocation();
  const isBackOffice = location.pathname.startsWith('/resto-admin') || location.pathname.startsWith('/livreur');
  const [showSplash, setShowSplash] = useState(() => {
    if (isBackOffice) return false;
    try { return window.matchMedia('(max-width: 800px)').matches; } catch { return false; }
  });
  useEffect(() => { if (isBackOffice) setShowSplash(false); }, [isBackOffice]);
  const doneSplash = () => setShowSplash(false);
  return (
    <>
      {showSplash && !isBackOffice && <SplashScreen onDone={doneSplash} />}
      <Suspense fallback={<Loading />}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/carte" element={<MenuPage />} />
          <Route path="/plat/:id" element={<DishPage />} />
          <Route path="/commande" element={<CheckoutPage />} />
          <Route path="/suivi" element={<TrackPage />} />
          <Route path="/suivi/:code" element={<TrackPage />} />
          <Route path="/reserver" element={<ReservationPage />} />
          <Route path="/resto-admin/connexion" element={<AdminLoginPage />} />
          <Route path="/resto-admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="statistiques" element={<AdminStatsPage />} />
            <Route path="commandes" element={<AdminOrdersPage />} />
            <Route path="livreurs" element={<AdminDeliveryPage />} />
            <Route path="plats" element={<AdminDishesPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="reservations" element={<AdminReservationsPage />} />
            <Route path="avis" element={<AdminReviewsPage />} />
            <Route path="bannieres" element={<AdminBannersPage />} />
            <Route path="parametres" element={<AdminSettingsPage />} />
          </Route>
          <Route path="/livreur/connexion" element={<DeliveryLoginPage />} />
          <Route path="/livreur" element={<DeliveryLayout />}>
            <Route index element={<DeliveryDashboardPage />} />
            <Route path="commande/:id" element={<DeliveryOrderPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

export function App() {
  return (
    <CartProvider>
      <AppRoutes />
    </CartProvider>
  );
}
