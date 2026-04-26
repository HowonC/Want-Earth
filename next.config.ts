import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  images: {
    domains: ['static.usernames.app-backend.toolsforhumanity.com'],
  },
  outputFileTracingRoot: path.resolve(process.cwd()),
  serverExternalPackages: ['better-sqlite3'],
  reactStrictMode: false,
};

export default nextConfig;
