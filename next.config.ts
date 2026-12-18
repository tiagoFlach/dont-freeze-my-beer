import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for GitHub Pages (generates the `out/` folder).
  output: "export",
  // Set by the Pages workflow (e.g. "/dont-freeze-my-beer"); empty for local dev.
  basePath: process.env.PAGES_BASE_PATH || "",
  // Writes pt/index.html instead of pt.html next to a pt/ folder, which static
  // hosts such as GitHub Pages resolve without ambiguity.
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
