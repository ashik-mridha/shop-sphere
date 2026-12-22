"use client";

import { StrictMode } from "react";
import { Toaster } from "react-hot-toast";
import ErrorBoundary from "../src/components/ui/ErrorBoundary";
import { ThemeProvider } from "../src/context/ThemeContext";
import { WishlistProvider } from "../src/context/WishlistContext";

export default function Providers({ children }) {
    return (
        <StrictMode>
            <ErrorBoundary>
                <ThemeProvider>
                    <WishlistProvider>
                        {children}
                        <Toaster
                            position="top-center"
                            toastOptions={{
                                style: { background: "var(--surface)", color: "var(--fg)", border: "1px solid var(--line)" },
                            }}
                        />
                    </WishlistProvider>
                </ThemeProvider>
            </ErrorBoundary>
        </StrictMode>
    );
}
