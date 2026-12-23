import { Navigate, useLocation } from "../lib/router";
import Spinner from "../components/ui/Spinner";
import useAuth from "../hooks/useAuth";

/** allowedRole: "customer" | "seller" | "admin" (legacy "user" accounts remain customers). */
export default function ProtectedRoute({ allowedRole, children }) {
    const { user, isPending, isLoggedIn, dashboardPath } = useAuth();
    const location = useLocation();

    if (isPending) return <div className="flex min-h-screen items-center justify-center"><Spinner label="Checking your session" /></div>;
    if (!isLoggedIn) return <Navigate to="/login" state={{ from: location }} replace />;
    if (user.banned) return <Navigate to="/login?error=blocked" replace />;

    const roleMatches = user.role === allowedRole || (allowedRole === "customer" && user.role === "user");
    if (allowedRole && !roleMatches) return <Navigate to={dashboardPath} replace />;
    return children;
}
