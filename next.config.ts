import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A lockfile also exists in the user's home directory; pin the root so Next
  // does not infer it and trace files from outside this project.
  outputFileTracingRoot: import.meta.dirname,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "img.youtube.com" },
    ],
  },
};

export default nextConfig;
