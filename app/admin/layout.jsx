"use client";

import DashboardLayout from "../../src/layouts/DashboardLayout";
import ProtectedRoute from "../../src/routes/ProtectedRoute";

export default function AdminLayout({ children }) {
    return (
        <ProtectedRoute allowedRole="admin">
            <DashboardLayout role="admin">{children}</DashboardLayout>
        </ProtectedRoute>
    );
}
