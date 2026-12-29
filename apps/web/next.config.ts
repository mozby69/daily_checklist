import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ['192.168.1.219', '192.168.1.219:3004', '191.168.1.219:5004', '172.17.197.155'],

  // Allows importing TypeScript directly from @repo/shared without rebuilding.

  transpilePackages: ["@repo/shared"],

};

export default nextConfig;
