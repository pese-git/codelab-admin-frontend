import { createRemoteJWKSet } from 'jose';

const JWKS_URL = process.env.NEXT_PUBLIC_JWKS_URL 
  || (process.env.NEXT_PUBLIC_AUTH_URL 
    ? `${process.env.NEXT_PUBLIC_AUTH_URL}/.well-known/jwks.json`
    : 'http://localhost:8003/.well-known/jwks.json');

console.log('[JWKS] Initializing with URL:', JWKS_URL);

// Создаем remote JWKS с настройками timeout и кэширования
export const getJWKS = () => {
  console.log('[JWKS] Creating remote JWK Set for URL:', JWKS_URL);
  
  return createRemoteJWKSet(new URL(JWKS_URL), {
    timeoutDuration: 10000,    // 10 секунд timeout для запроса
    cooldownDuration: 30000,   // 30 секунд между обновлениями
    cacheMaxAge: 600000,       // 10 минут кэш для ключей
  });
};
