import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Same as ParaFikra: Cloudinary does all resizing, Vercel's optimizer is bypassed.
    // Default deviceSizes/imageSizes are kept on purpose so both sites request identical URLs.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" }],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
