import { Navigate, Route, Routes } from 'react-router-dom';
import { CartProvider } from './contexts/CartContext';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { DishPage } from './pages/DishPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TrackPage } from './pages/TrackPage';
import { ReservationPage } from './pages/ReservationPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminDishesPage } from './pages/admin/AdminDishesPage';
import { AdminBannersPage } from './pages/admin/AdminBannersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminStatsPage } from './pages/admin/AdminStatsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminReservationsPage } from './pages/admin/AdminReservationsPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';

export function App() {
  return (
    <CartProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/carte" element={<MenuPage />} />
        <Route path="/plat/:id" element={<DishPage />} />
        <Route path="/commande" element={<CheckoutPage />} />
        <Route path="/suivi/:code" element={<TrackPage />} />
        <Route path="/reserver" element={<ReservationPage />} />
        <Route path="/admin/connexion" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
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
    </CartProvider>
  );
}
