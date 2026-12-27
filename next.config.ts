import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Named cache profile for published Sanity content. The 60-second revalidate
  // interval matches Requirement 5.7, so content refreshes within 60 seconds
  // even if the revalidation webhook fails.
  cacheLife: {
    cms: {
      stale: 60,
      revalidate: 60,
      expire: 3600,
    },
  },
  images: {
    // Sanity-hosted photographs only. No other remote image hosts are allowed.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/9s8odfhd/production/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
