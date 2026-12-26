import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.pinimg.com',
      },
    ],
  },
  devIndicators: false,
  reactCompiler: true,
  async redirects() {
    return [
      { source: "/blog/:path*", destination: "/notes/:path*", permanent: true },
      {
        source: "/resume",
        destination: "/resume.pdf",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
