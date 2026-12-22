import { Suspense } from "react";
import Spinner from "../src/components/ui/Spinner";
import Providers from "./providers";
import "./globals.css";

export const metadata = {
    title: {
        default: "ShopSphere | Quality essentials, delivered",
        template: "%s | ShopSphere",
    },
    description: "Shop quality tech and everyday essentials at ShopSphere.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
            <body>
                <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Spinner label="Loading ShopSphere" /></div>}>
                    <Providers>{children}</Providers>
                </Suspense>
            </body>
        </html>
    );
}
