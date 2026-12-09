import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // V66 isolated lab experiment; do not promote without measured improvement.
  experimental: { inlineCss: true },
};

export default nextConfig;
