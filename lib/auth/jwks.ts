import { createRemoteJWKSet } from 'jose';

const JWKS_URL = process.env.NEXT_PUBLIC_AUTH_SERVICE_URL 
  ? `${process.env.NEXT_PUBLIC_AUTH_SERVICE_URL}/.well-known/jwks.json`
  : 'http://localhost:8003/.well-known/jwks.json';

// Создаем remote JWKS с автоматическим кэшированием
export const getJWKS = () => createRemoteJWKSet(new URL(JWKS_URL));
