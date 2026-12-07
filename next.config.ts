import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.BUILD_DIR || ".next",
  trailingSlash: false,
  reactStrictMode: true,
  transpilePackages: ["framer-motion"],
  outputFileTracingIncludes: {
    "/api/**/*": ["./prisma/dev.db", "./prisma/schema.prisma"],
    "/**/*": ["./prisma/dev.db", "./prisma/schema.prisma"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  // Strict linting & typechecking during build
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  async redirects() {
    return [
      {
        source: "/tariffs",
        destination: "/pricing",
        permanent: true,
      },
      // Consolidate legacy duplicate service slugs to canonical Chennai URLs
      {
        source: "/services/hourly-driver",
        destination: "/services/hourly-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/hourly",
        destination: "/services/hourly-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/full-day-driver",
        destination: "/services/full-day-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/full-day",
        destination: "/services/full-day-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/airport-transfer",
        destination: "/services/airport-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/airport",
        destination: "/services/airport-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/airport-driver",
        destination: "/services/airport-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/outstation-driver",
        destination: "/services/outstation-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/outstation",
        destination: "/services/outstation-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/monthly",
        destination: "/services/monthly-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/monthly-driver",
        destination: "/services/monthly-driver-chennai",
        permanent: true,
      },
      {
        source: "/services/corporate",
        destination: "/services/corporate-chauffeur",
        permanent: true,
      },
      {
        source: "/services/personal",
        destination: "/services/personal-chauffeur",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
