const FALLBACK_API_URL = 'https://black-truck-backend-production.up.railway.app';

export const API_BASE_URL: string = (process.env.EXPO_PUBLIC_API_URL ?? FALLBACK_API_URL).replace(
  /\/+$/,
  '',
);

export const API_TIMEOUT_MS = 15000;
