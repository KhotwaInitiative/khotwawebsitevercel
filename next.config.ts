import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/preview", destination: "/", permanent: false },
      { source: "/preview/forms/company", destination: "/company", permanent: false },
    ];
  },
};

export default nextConfig;
