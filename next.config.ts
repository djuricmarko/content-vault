import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async redirects() {
    // Routes from before the v2 redesign, kept so old bookmarks still work.
    return [
      { source: "/dashboard/add", destination: "/dashboard/new", permanent: true },
      { source: "/dashboard/category/:id/add", destination: "/dashboard/new?category=:id", permanent: true },
      { source: "/dashboard/entry/:id/edit", destination: "/dashboard/entry/:id", permanent: true },
    ];
  },
};

export default nextConfig;
