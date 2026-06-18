import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  reactStrictMode: true,
  productionBrowserSourceMaps: false,

  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
    // Optimize bundling
    optimizePackageImports: [
      '@anthropic-ai/sdk',
      '@google/generative-ai',
      'lucide-react',
    ],
  },
};

export default nextConfig;
