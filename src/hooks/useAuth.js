import { useNavigate } from "../lib/router";
import toast from "react-hot-toast";
import { authClient } from "../lib/auth-client";
import { clearAuthToken } from "../lib/auth-token";

/** Thin wrapper over Better Auth's session hook. */
export default function useAuth() {
    const { data: session, isPending, refetch } = authClient.useSession();
    const navigate = useNavigate();
    const user = session?.user ?? null;
    const role = String(user?.role || "user").toLowerCase();

    async function logout() {
        try {
            const result = await authClient.signOut();
            if (result?.error) throw new Error(result.error.message || "Sign out failed.");
            navigate("/", { replace: true });
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Sign out failed. Please try again.");
        } finally {
            clearAuthToken();
        }
    }

    return {
        user,
        isPending,
        isLoggedIn: Boolean(user),
        isAdmin: role === "admin",
        isSeller: role === "seller",
        dashboardPath: role === "admin" ? "/admin/dashboard" : role === "seller" ? "/seller/dashboard" : "/user/dashboard",
        refreshSession: refetch,
        logout,
    };
}
