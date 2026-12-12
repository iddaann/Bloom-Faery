import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { SupabaseRuntimeConfig } from '../types';

const CONFIG_STORAGE_KEY = 'lunea_supabase_runtime_config';

let cachedClient: SupabaseClient | null = null;
let cachedSignature = '';

export function getRuntimeSupabaseConfig(): SupabaseRuntimeConfig {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

  if (envUrl && envKey && !envUrl.includes('your-project-id')) {
    return { url: envUrl, anonKey: envKey };
  }

  try {
    const raw = window.sessionStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseRuntimeConfig>;
      if (parsed.url && parsed.anonKey) {
        return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return { url: '', anonKey: '' };
}

export function saveRuntimeSupabaseConfig(config: SupabaseRuntimeConfig): void {
  try {
    if (!config.url.trim() || !config.anonKey.trim()) {
      window.sessionStorage.removeItem(CONFIG_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(
        CONFIG_STORAGE_KEY,
        JSON.stringify({ url: config.url.trim(), anonKey: config.anonKey.trim() })
      );
    }
  } catch {
    // Ignore storage write errors
  }
  cachedClient = null;
  cachedSignature = '';
}

export function isSupabaseConfigured(): boolean {
  const cfg = getRuntimeSupabaseConfig();
  return Boolean(cfg.url && cfg.anonKey && cfg.url.startsWith('http'));
}

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getRuntimeSupabaseConfig();
  if (!cfg.url || !cfg.anonKey || !cfg.url.startsWith('http')) {
    return null;
  }

  const signature = `${cfg.url}|${cfg.anonKey}`;
  if (cachedClient && cachedSignature === signature) {
    return cachedClient;
  }

  cachedClient = createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  });
  cachedSignature = signature;
  return cachedClient;
}
