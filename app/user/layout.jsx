"use client";

import DashboardLayout from "../../src/layouts/DashboardLayout";
import ProtectedRoute from "../../src/routes/ProtectedRoute";

export default function UserLayout({ children }) {
    return (
        <ProtectedRoute allowedRole="customer">
            <DashboardLayout role="user">{children}</DashboardLayout>
        </ProtectedRoute>
    );
}
