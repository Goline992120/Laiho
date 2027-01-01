import { Capacitor } from '@capacitor/core';

export const PRODUCTION_API_BASE = 'https://anhtraiship.ai.studio';

function normalizeHttpsBase(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.origin;
    }
    if (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')) {
      return parsed.origin;
    }
  } catch {
    return '';
  }
  return '';
}

export function getApiBaseUrl(): string {
  const envBase = normalizeHttpsBase(import.meta.env?.VITE_API_BASE_URL || '');
  if (Capacitor.isNativePlatform()) {
    return envBase || PRODUCTION_API_BASE;
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return '';
    }
    if (envBase && envBase === window.location.origin) {
      return '';
    }
  }
  return envBase;
}

export function resolveApiUrl(apiPath: string): string {
  const normalizedPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}
