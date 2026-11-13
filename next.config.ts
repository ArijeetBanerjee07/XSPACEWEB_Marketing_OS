import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["grapesjs"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
