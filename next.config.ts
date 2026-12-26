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
      // Articles that were replaced by better ones.
      { source: "/notes/the-first-command", destination: "/notes/the-box-said-no", permanent: true },
      { source: "/notes/reading-a-repository", destination: "/notes/you-are-the-chatbot", permanent: true },
      { source: "/notes/background-jobs", destination: "/notes/take-a-number", permanent: true },
      { source: "/notes/missing-booking-response", destination: "/notes/press-once", permanent: true },
      { source: "/notes/carousel-edges", destination: "/notes", permanent: true },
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
