import { Navigate, Route, Routes } from "react-router-dom";
import PublicLayout from "./components/layout/PublicLayout";
import AdminLayout from "./components/layout/AdminLayout";
import AdminRoute from "./routes/AdminRoute";
import HomePage from "./pages/public/HomePage";
import CheckoutPage from "./pages/public/CheckoutPage";
import SuccessPage from "./pages/public/SuccessPage";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminRegistrationsPage from "./pages/admin/AdminRegistrationsPage";
import AdminRegistrationDetailPage from "./pages/admin/AdminRegistrationDetailPage";
import AdminPackagesPage from "./pages/admin/AdminPackagesPage";
import AdminVouchersPage from "./pages/admin/AdminVouchersPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/checkout/:registrationId" element={<CheckoutPage />} />
        <Route path="/success/:registrationId" element={<SuccessPage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="registrations" element={<AdminRegistrationsPage />} />
          <Route path="registrations/:id" element={<AdminRegistrationDetailPage />} />
          <Route path="packages" element={<AdminPackagesPage />} />
          <Route path="vouchers" element={<AdminVouchersPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
