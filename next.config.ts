import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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

// Enables Cloudflare bindings in dev (D1, vars) via miniflare
import("@opennextjs/cloudflare").then((m) =>
  m.initOpenNextCloudflareForDev()
);
