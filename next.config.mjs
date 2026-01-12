/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Cloudflare Pages 兼容性配置
  experimental: {
    runtime: 'experimental-edge',
  },
}

export default nextConfig
