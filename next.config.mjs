// Backend API that /api/* is proxied to (same-origin, so Better Auth cookies stay first-party).
// Override with API_PROXY_TARGET in the hosting environment; the deployed API is the production default.
const DEFAULT_PRODUCTION_API = "https://shop-sphere-server-three.vercel.app";
const isProduction = process.env.NODE_ENV === "production";
const apiTarget = (process.env.API_PROXY_TARGET || (isProduction ? DEFAULT_PRODUCTION_API : "http://127.0.0.1:5000")).replace(/\/+$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
    agentRules: false,
    experimental: { agentUpgrade: false },
    async rewrites() {
        return [{ source: "/api/:path*", destination: `${apiTarget}/api/:path*` }];
    },
};

export default nextConfig;
