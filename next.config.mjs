const isProduction = process.env.NODE_ENV === "production";
const apiTarget = (process.env.API_PROXY_TARGET || (isProduction ? "" : "http://127.0.0.1:5000")).replace(/\/+$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
    agentRules: false,
    experimental: { agentUpgrade: false },
    async rewrites() {
        if (apiTarget) return [{ source: "/api/:path*", destination: `${apiTarget}/api/:path*` }];
        if (process.env.NEXT_PUBLIC_API_URL) return [];
        throw new Error("Set API_PROXY_TARGET or NEXT_PUBLIC_API_URL to configure the backend API.");
    },
};

export default nextConfig;
