// Defaults are the live URLs; e2e tests point these at local servers.
export const API_URL = import.meta.env.VITE_API_URL || 'https://vmq.onrender.com';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://vmq-server.onrender.com';
