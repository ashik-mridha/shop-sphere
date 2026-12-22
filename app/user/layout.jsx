"use client";

import DashboardLayout from "../../src/layouts/DashboardLayout";
import ProtectedRoute from "../../src/routes/ProtectedRoute";

export default function UserLayout({ children }) {
    return (
        <ProtectedRoute allowedRole="user">
            <DashboardLayout role="user">{children}</DashboardLayout>
        </ProtectedRoute>
    );
}
