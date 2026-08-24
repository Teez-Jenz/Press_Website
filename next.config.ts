import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "jzgfzlyogofxhrjkwbuk.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        // Allow any external https image URL (for image_url fields)
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
