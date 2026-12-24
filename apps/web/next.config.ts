import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@doctoli/console-ui', '@doctoli/domain', '@doctoli/console-session', '@doctoli/api-client'],
};

export default nextConfig;
