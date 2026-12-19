import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
  // Der Entwicklungsserver läuft hier hinter einer Preview-Domain.
  allowedDevOrigins: ["*.freebuff.site", "*.agent37.app", "localhost", "127.0.0.1"],
};

export default nextConfig;
