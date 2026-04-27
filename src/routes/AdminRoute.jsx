import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LoadingState from "../components/common/LoadingState";

export default function AdminRoute() {
  const { loading, isAdmin } = useAuth();

  if (loading) {
    return <LoadingState text="Memeriksa sesi admin..." />;
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
