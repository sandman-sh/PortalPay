import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {}, // Silence Turbopack webpack-coexistence check error in Next.js 16
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Prevent Webpack/Turbopack warnings about Node-specific modules in the browser bundle
      config.resolve.fallback = {
        ...config.resolve.fallback,
        crypto: false,
        fs: false,
        path: false,
        stream: false,
      };
    }
    return config;
  },
};

export default nextConfig;
