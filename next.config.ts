import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    // Exclude my-app subdirectory from compilation
  },
}

export default nextConfig
