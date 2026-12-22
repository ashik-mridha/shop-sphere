"use client";

import DashboardLayout from "../../src/layouts/DashboardLayout";
import ProtectedRoute from "../../src/routes/ProtectedRoute";

export default function SellerLayout({ children }) {
    return (
        <ProtectedRoute allowedRole="seller">
            <DashboardLayout role="seller">{children}</DashboardLayout>
        </ProtectedRoute>
    );
}
