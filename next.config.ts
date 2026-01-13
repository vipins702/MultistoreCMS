import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

  // Suppress hydration warnings from browser extensions
  reactStrictMode: true,

  experimental: {
    // Suppress hydration mismatch warnings
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
