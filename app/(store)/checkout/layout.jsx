"use client";

import ProtectedRoute from "../../../src/routes/ProtectedRoute";

export default function CheckoutLayout({ children }) {
    return <ProtectedRoute>{children}</ProtectedRoute>;
}
