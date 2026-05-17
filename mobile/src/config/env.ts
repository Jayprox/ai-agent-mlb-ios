const devApiBase =
  typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_BASE
    ? process.env.EXPO_PUBLIC_API_BASE
    : 'http://localhost:3001';

/** Railway / production API — set EXPO_PUBLIC_API_BASE in .env */
export const API_BASE = devApiBase.replace(/\/$/, '');
