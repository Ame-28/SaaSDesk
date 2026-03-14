import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api",
        destination: "http://localhost:8000/api",
      },
    ];
  },
};

export default nextConfig;