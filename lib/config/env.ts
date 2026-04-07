/**
 * Centralized environment configuration
 * All environment variables are validated and typed here
 */

export const env = {
  // JWT Configuration
  jwtIssuer: process.env.NEXT_PUBLIC_JWT_ISSUER || 'https://auth.codelab.local',
  jwtAudience: process.env.NEXT_PUBLIC_JWT_AUDIENCE || 'codelab-api',
  jwksUrl: process.env.NEXT_PUBLIC_JWKS_URL || 'https://auth.codelab.local/.well-known/jwks.json',
  
  // API Services
  authServiceUrl: process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || 'http://localhost:8000',
  coreServiceUrl: process.env.NEXT_PUBLIC_CORE_SERVICE_URL || 'http://localhost:8001',
  
  // API Configuration
  apiTimeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000'),
  
  // Development
  enableMSW: process.env.NEXT_PUBLIC_ENABLE_MSW === 'true',
} as const;

// Валидация при запуске на сервере
if (typeof window === 'undefined') {
  console.log('[ENV] Environment configuration loaded:', {
    jwtIssuer: env.jwtIssuer,
    jwtAudience: env.jwtAudience,
    jwksUrl: env.jwksUrl,
    authServiceUrl: env.authServiceUrl,
    coreServiceUrl: env.coreServiceUrl,
    apiTimeout: env.apiTimeout,
    enableMSW: env.enableMSW,
  });
}
