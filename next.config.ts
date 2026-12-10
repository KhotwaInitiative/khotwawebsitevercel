import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  async redirects() {
    return [
      { source: "/preview", destination: "/", permanent: false },
      { source: "/preview/forms/company", destination: "/company", permanent: false },
    ];
  },
};
