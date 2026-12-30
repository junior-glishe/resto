import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CartProvider } from './contexts/CartContext';
import { HomePage } from './pages/HomePage';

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

function Loading() {
  return <div style={{minHeight:'50vh',display:'grid',placeItems:'center'}}><div style={{width:36,height:36,border:'3px solid #eee6c8',borderTopColor:'#d4a017',borderRadius:'50%',animation:'sa-spin .8s linear infinite'}} /><style>{`@keyframes sa-spin{to{transform:rotate(360deg)}}`}</style></div>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); }, [pathname]);
  return null;
}

export function App() {
  return (
    <CartProvider>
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
            <Route path="plats" element={<AdminDishesPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="reservations" element={<AdminReservationsPage />} />
            <Route path="avis" element={<AdminReviewsPage />} />
            <Route path="bannieres" element={<AdminBannersPage />} />
            <Route path="parametres" element={<AdminSettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </CartProvider>
  );
}
