import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product images live on ParaFikra's Cloudinary account. The loader injects
    // f_auto,q_auto,w_<n> so Vercel's image optimizer (and its quota) is never used.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "**.supabase.co" },
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
