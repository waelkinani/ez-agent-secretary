import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Request-time APIs (auth cookies, chat, storage) should not be cached.
  agentRules: false,
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
