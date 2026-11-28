export const BASE_URL =
  import.meta.env.VITE_BASE_URL !== undefined && import.meta.env.VITE_BASE_URL !== ''
    ? import.meta.env.VITE_BASE_URL
    : (import.meta.env.PROD ? '' : 'http://localhost:5000');

export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');
