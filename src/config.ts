const envUrl = import.meta.env.VITE_API_BASE_URL;

export const API_BASE_URL =
  envUrl && envUrl.trim() !== ''
    ? envUrl.trim().replace(/\/+$/, '')
    : 'https://api-freshscan.elyestra.org';
