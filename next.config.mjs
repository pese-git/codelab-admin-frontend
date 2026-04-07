/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // HSTS - принудительное использование HTTPS
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
          // CSP - защита от XSS и injection атак
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              "font-src 'self' data:",
              "connect-src 'self' http://localhost:8000 http://localhost:8001 http://localhost:8003 http://localhost:8004 ws://localhost:8004",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
          // X-XSS-Protection - дополнительная защита от XSS для старых браузеров
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          // X-Frame-Options - защита от clickjacking
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          // X-Content-Type-Options - защита от MIME sniffing
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          // Referrer-Policy - контроль передачи referrer
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          // Permissions-Policy - контроль browser features
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
        ],
      },
    ];
  },

  async rewrites() {
    return {
      beforeFiles: [
        // Проксирование запросов к Auth Service User Management API
        {
          source: '/api/v1/auth/admin/users/:path*',
          destination: 'http://localhost:8000/api/v1/auth/admin/users/:path*',
        },
      ],
    };
  },
};

export default nextConfig;
