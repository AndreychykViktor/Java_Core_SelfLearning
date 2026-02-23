// Якщо VITE_API_URL не задано (наприклад на Heroku) — використовуємо поточний хост (відносні запити)
export const API_URL =
  import.meta.env.VITE_API_URL ??
  (typeof window !== "undefined" ? window.location.origin : "");
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
