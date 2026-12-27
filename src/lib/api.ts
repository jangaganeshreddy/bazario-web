import type { AuthResult, Tokens } from './types';

/**
 * Bazario API client.
 * - Works on the server (public GETs, no auth) and the client (with tokens).
 * - Transparently refreshes an expired access token once on a 401.
 */

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? 'https://bazario-api.onrender.com/api';

const ACCESS_KEY = 'bazario_access';
const REFRESH_KEY = 'bazario_refresh';

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;
  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** Token persistence (client only; no-ops on the server). */
export const tokenStore = {
  get access(): string | null {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(ACCESS_KEY);
  },
  get refresh(): string | null {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(REFRESH_KEY);
  },
  set(tokens: Tokens) {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(ACCESS_KEY, tokens.accessToken);
    window.localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
  },
  clear() {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(ACCESS_KEY);
    window.localStorage.removeItem(REFRESH_KEY);
  },
};

type RequestInitEx = RequestInit & {
  /** Force-disable the Authorization header (used for public SSR fetches). */
  auth?: boolean;
};

async function raw<T>(path: string, init: RequestInit, token?: string | null): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const text = await res.text();
  const body = text ? safeJson(text) : null;

  if (!res.ok) {
    const message =
      (body && typeof body === 'object' && 'message' in body
        ? String((body as Record<string, unknown>).message)
        : null) ?? res.statusText ?? 'Request failed';
    const code =
      body && typeof body === 'object' && 'code' in body
        ? String((body as Record<string, unknown>).code)
        : undefined;
    const details =
      body && typeof body === 'object' && 'details' in body
        ? (body as Record<string, unknown>).details
        : undefined;
    throw new ApiError(res.status, message, code, details);
  }
  return body as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  const rt = tokenStore.refresh;
  if (!rt) return false;
  if (!refreshInFlight) {
    refreshInFlight = raw<AuthResult>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken: rt }),
    })
      .then((result) => {
        tokenStore.set(result.tokens);
        return true;
      })
      .catch(() => {
        tokenStore.clear();
        return false;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

/** Core request with one-shot refresh-on-401. */
export async function api<T>(path: string, init: RequestInitEx = {}): Promise<T> {
  const { auth, ...rest } = init;
  const useToken = auth === false ? undefined : tokenStore.access ?? undefined;
  try {
    return await raw<T>(path, rest, useToken);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 && auth !== false && tokenStore.refresh) {
      const ok = await tryRefresh();
      if (ok) return raw<T>(path, rest, tokenStore.access ?? undefined);
    }
    throw err;
  }
}

/** Build a query string, skipping null/undefined/empty values. */
export function qs(params: Record<string, unknown>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    sp.set(key, String(value));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}
