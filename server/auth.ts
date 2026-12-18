/**
 * Authentification côté serveur (middleware Vercel), en fonctions pures et testables.
 *
 * - Un mot de passe unique (variable d'environnement AUTH_PASSWORD) protège tout le site.
 * - Une session est un cookie signé HMAC-SHA256 (clé AUTH_SECRET + mot de passe) avec expiration :
 *   changer le mot de passe ou la clé déconnecte toutes les sessions.
 * - Sans session valide : les pages redirigent vers /login, les autres requêtes reçoivent 401.
 * - Si les variables ne sont pas configurées, le site reste fermé (503) : jamais ouvert par défaut.
 */
import { renderLoginPage, renderMessagePage } from './loginPage.js';

export interface AuthEnv {
  password?: string;
  secret?: string;
}

export interface AuthOptions {
  /** Pause après un mot de passe faux, pour ralentir les essais en série. */
  failDelayMs?: number;
  sessionDays?: number;
  now?: number;
}

export const COOKIE_NAME = 'dhub_session';
export const LOGIN_PATH = '/login';
export const LOGOUT_PATH = '/logout';
export const MIN_SECRET_LENGTH = 32;

/** Fichiers sans contenu sensible, nécessaires aux robots et à l'installation de la PWA. */
const PUBLIC_EXACT = new Set(['/robots.txt', '/manifest.webmanifest', '/favicon.ico']);
const PUBLIC_PREFIXES = ['/icons/'];

export const NO_INDEX = 'noindex, nofollow, noarchive';

const encoder = new TextEncoder();

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_EXACT.has(pathname) || PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
}

function base64url(bytes: ArrayBuffer): string {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(key: string, message: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', k, encoder.encode(message));
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** Compare deux chaînes en temps constant (via leurs HMAC, de longueur fixe). */
export async function safeCompare(secret: string, a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([hmac(secret, a), hmac(secret, b)]);
  return timingSafeEqual(new Uint8Array(ha), new Uint8Array(hb));
}

const signingKey = (env: Required<AuthEnv>) => `${env.secret}\u0000${env.password}`;

export async function createSessionToken(env: Required<AuthEnv>, expiresAtSec: number): Promise<string> {
  const sig = base64url(await hmac(signingKey(env), `v1.${expiresAtSec}`));
  return `${expiresAtSec}.${sig}`;
}

export async function verifySessionToken(env: Required<AuthEnv>, token: string, nowMs: number): Promise<boolean> {
  const m = /^(\d{1,12})\.([A-Za-z0-9_-]{20,})$/.exec(token);
  if (!m) return false;
  const exp = Number(m[1]);
  if (exp * 1000 <= nowMs) return false;
  const expected = await createSessionToken(env, exp);
  return timingSafeEqual(encoder.encode(expected), encoder.encode(token));
}

export function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

/** N'accepte qu'un chemin local (« /… »), jamais une autre origine ni les pages d'authentification. */
export function safeNext(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/';
  if (value.startsWith(LOGIN_PATH) || value.startsWith(LOGOUT_PATH)) return '/';
  return value;
}

const BASE_HEADERS: Record<string, string> = {
  'X-Robots-Tag': NO_INDEX,
  'Cache-Control': 'no-store',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  // « same-origin » et non « no-referrer » : avec no-referrer, Chrome envoie « Origin: null »
  // à la soumission du formulaire, ce que la vérification d'origine refuserait.
  'Referrer-Policy': 'same-origin',
};

const HTML_CSP =
  "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

function html(body: string, status: number, extra: Record<string, string> = {}): Response {
  return new Response(body, {
    status,
    headers: { ...BASE_HEADERS, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': HTML_CSP, ...extra },
  });
}

function redirect(location: string, status: 302 | 303, extra: Record<string, string> = {}): Response {
  return new Response(null, { status, headers: { ...BASE_HEADERS, Location: location, ...extra } });
}

function sessionCookie(token: string, maxAgeSec: number): string {
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSec}`;
}

function wantsHtml(req: Request): boolean {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  return req.headers.get('sec-fetch-mode') === 'navigate' || (req.headers.get('accept') ?? '').includes('text/html');
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Décide du sort d'une requête.
 * Renvoie une Response à envoyer telle quelle, ou null pour laisser passer la requête.
 */
export async function handleRequest(req: Request, env: AuthEnv, opts: AuthOptions = {}): Promise<Response | null> {
  const url = new URL(req.url);
  const path = url.pathname;
  const now = opts.now ?? Date.now();

  if (isPublicPath(path)) return null;

  if (!env.password || !env.secret || env.secret.length < MIN_SECRET_LENGTH) {
    return html(
      renderMessagePage('Accès fermé', "L'authentification n'est pas configurée sur ce déploiement."),
      503,
    );
  }
  const cfg = { password: env.password, secret: env.secret };
  const token = readCookie(req.headers.get('cookie'), COOKIE_NAME);
  const authenticated = token !== null && (await verifySessionToken(cfg, token, now));

  if (path === LOGOUT_PATH) {
    return redirect(LOGIN_PATH, 302, { 'Set-Cookie': sessionCookie('', 0) });
  }

  if (path === LOGIN_PATH) {
    const next = safeNext(url.searchParams.get('next'));
    if (req.method === 'POST') {
      const origin = req.headers.get('origin');
      if (origin && origin !== url.origin) return html(renderMessagePage('Refusé', 'Origine non autorisée.'), 403);
      const form = await req.formData().catch(() => null);
      const given = String(form?.get('password') ?? '');
      const target = safeNext(String(form?.get('next') ?? next));
      if (given && (await safeCompare(cfg.secret, given, cfg.password))) {
        const days = opts.sessionDays ?? 30;
        const exp = Math.floor(now / 1000) + days * 86_400;
        return redirect(target, 303, { 'Set-Cookie': sessionCookie(await createSessionToken(cfg, exp), days * 86_400) });
      }
      await sleep(opts.failDelayMs ?? 1000);
      return html(renderLoginPage({ next: target, error: true }), 401);
    }
    if (authenticated) return redirect(next, 302);
    return html(renderLoginPage({ next }), 200);
  }

  if (authenticated) return null;

  if (wantsHtml(req)) {
    const next = safeNext(path + url.search);
    const location = next === '/' ? LOGIN_PATH : `${LOGIN_PATH}?next=${encodeURIComponent(next)}`;
    return redirect(location, 302);
  }
  return new Response('Authentification requise', {
    status: 401,
    headers: { ...BASE_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
