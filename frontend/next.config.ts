import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  // If your Rust backend is on localhost, you can set up a rewrite to avoid CORS issues 
  // during development if you aren't using the mTLS fetch approach:
  // async rewrites() {
  //   return [
  //     {
  //       source: '/api/:path*',
  //       destination: 'https://localhost:8080/:path*',
  //     },
  //   ];
  // },
};

export default nextConfig;