import { fileURLToPath } from "node:url";

const clientRoot = fileURLToPath(new URL(".", import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  // Keep Turbopack's workspace root at the Next.js app so it can resolve
  // dependencies installed in client/node_modules in this monorepo layout.
  turbopack: {
    root: clientRoot,
  },
};

export default nextConfig;
