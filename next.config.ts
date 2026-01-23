import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: { unoptimized: true },

  // Suppress hydration warnings from browser extensions
  reactStrictMode: true,

  experimental: {
    // Increase body size limit for large image uploads
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

export default nextConfig;
