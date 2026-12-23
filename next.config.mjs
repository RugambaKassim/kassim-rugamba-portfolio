/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['better-sqlite3', 'pdf-parse', 'mammoth'],
  poweredByHeader: false,
  allowedDevOrigins: ['*.freebuff.site', '*.agent37.app'],
};

export default nextConfig;
