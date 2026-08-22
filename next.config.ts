import type { NextConfig } from "next";

// Security headers live in `proxy.ts`, where the CSP can receive a fresh nonce
// for each request. A static Next config cannot provide one.
const nextConfig: NextConfig = {};

export default nextConfig;
