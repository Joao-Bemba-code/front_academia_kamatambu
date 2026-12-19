/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '**',
      },
    ],
  },
  // Proxy para a API (mesma origem, evita CORS quando o front corre noutra porta)
  async rewrites() {
    const api = process.env.API_PROXY_TARGET || 'http://127.0.0.1:4000'
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        { source: '/backend/:path*', destination: `${api}/:path*` },
      ],
    }
  },
};

export default nextConfig;