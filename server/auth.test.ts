import { describe, expect, it } from 'vitest';
import {
  COOKIE_NAME,
  createSessionToken,
  handleRequest,
  readCookie,
  safeNext,
  verifySessionToken,
} from './auth';

const env = { password: 'mot-de-passe-test', secret: 'x'.repeat(40) };
const ORIGIN = 'https://hub.example.com';
const NOW = Date.UTC(2027, 0, 15);
const opts = { failDelayMs: 0, now: NOW };

const nav = (path: string, cookie?: string) =>
  new Request(ORIGIN + path, {
    headers: { accept: 'text/html', 'sec-fetch-mode': 'navigate', ...(cookie ? { cookie } : {}) },
  });

const login = (password: string, next = '/plan-these', origin = ORIGIN) =>
  new Request(`${ORIGIN}/login`, {
    method: 'POST',
    headers: { origin, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ password, next }).toString(),
  });

async function sessionCookie(): Promise<string> {
  const res = await handleRequest(login(env.password), env, opts);
  const set = res?.headers.get('set-cookie') ?? '';
  return set.split(';')[0];
}

describe('handleRequest', () => {
  it('reste fermé si non configuré', async () => {
    const res = await handleRequest(nav('/'), {}, opts);
    expect(res?.status).toBe(503);
    const weak = await handleRequest(nav('/'), { password: 'a', secret: 'court' }, opts);
    expect(weak?.status).toBe(503);
  });

  it('laisse passer les fichiers publics', async () => {
    for (const p of ['/robots.txt', '/manifest.webmanifest', '/icons/icon-192.png']) {
      expect(await handleRequest(nav(p), env, opts)).toBeNull();
    }
  });

  it('redirige une page vers /login en gardant la destination', async () => {
    const res = await handleRequest(nav('/plan-these/livrables?x=1'), env, opts);
    expect(res?.status).toBe(302);
    expect(res?.headers.get('location')).toBe('/login?next=%2Fplan-these%2Flivrables%3Fx%3D1');
    expect(res?.headers.get('x-robots-tag')).toContain('noindex');
  });

  it('refuse les autres requêtes sans session', async () => {
    const res = await handleRequest(new Request(`${ORIGIN}/assets/index.js`), env, opts);
    expect(res?.status).toBe(401);
  });

  it('affiche la page de connexion non indexable', async () => {
    const res = await handleRequest(nav('/login'), env, opts);
    expect(res?.status).toBe(200);
    expect(res?.headers.get('x-robots-tag')).toContain('noindex');
    expect(res?.headers.get('cache-control')).toBe('no-store');
    // Sinon le navigateur envoie « Origin: null » et la connexion serait refusée.
    expect(res?.headers.get('referrer-policy')).toBe('same-origin');
    expect(await res?.text()).toContain('name="password"');
  });

  it('refuse un mauvais mot de passe', async () => {
    const res = await handleRequest(login('faux'), env, opts);
    expect(res?.status).toBe(401);
    expect(res?.headers.get('set-cookie')).toBeNull();
    expect(await res?.text()).toContain('Mot de passe incorrect');
  });

  it('refuse une connexion venant d’une autre origine', async () => {
    const res = await handleRequest(login(env.password, '/', 'https://evil.example'), env, opts);
    expect(res?.status).toBe(403);
    const opaque = await handleRequest(login(env.password, '/', 'null'), env, opts);
    expect(opaque?.status).toBe(403);
  });

  it('ouvre une session avec le bon mot de passe', async () => {
    const res = await handleRequest(login(env.password), env, opts);
    expect(res?.status).toBe(303);
    expect(res?.headers.get('location')).toBe('/plan-these');
    const set = res?.headers.get('set-cookie') ?? '';
    expect(set).toContain(`${COOKIE_NAME}=`);
    expect(set).toContain('HttpOnly');
    expect(set).toContain('Secure');
    expect(set).toContain('SameSite=Lax');

    const cookie = await sessionCookie();
    expect(await handleRequest(nav('/plan-these', cookie), env, opts)).toBeNull();
    expect(await handleRequest(new Request(`${ORIGIN}/assets/index.js`, { headers: { cookie } }), env, opts)).toBeNull();
  });

  it('rejette une session expirée, falsifiée ou après changement de mot de passe', async () => {
    const cookie = await sessionCookie();
    const later = { ...opts, now: NOW + 31 * 86_400_000 };
    expect((await handleRequest(nav('/', cookie), env, later))?.status).toBe(302);

    const tampered = cookie.replace(/.$/, (c) => (c === 'A' ? 'B' : 'A'));
    expect((await handleRequest(nav('/', tampered), env, opts))?.status).toBe(302);

    const changed = { ...env, password: 'nouveau-mot-de-passe' };
    expect((await handleRequest(nav('/', cookie), changed, opts))?.status).toBe(302);
  });

  it('la déconnexion efface le cookie', async () => {
    const cookie = await sessionCookie();
    const res = await handleRequest(nav('/logout', cookie), env, opts);
    expect(res?.status).toBe(302);
    expect(res?.headers.get('location')).toBe('/login');
    expect(res?.headers.get('set-cookie')).toContain('Max-Age=0');
  });

  it('un utilisateur connecté qui ouvre /login est renvoyé vers l’app', async () => {
    const cookie = await sessionCookie();
    const res = await handleRequest(nav('/login?next=/plan-these', cookie), env, opts);
    expect(res?.status).toBe(302);
    expect(res?.headers.get('location')).toBe('/plan-these');
  });
});

describe('utilitaires', () => {
  it('safeNext n’accepte que des chemins locaux', () => {
    expect(safeNext('/plan-these')).toBe('/plan-these');
    expect(safeNext('//evil.com')).toBe('/');
    expect(safeNext('/\\evil.com')).toBe('/');
    expect(safeNext('https://evil.com')).toBe('/');
    expect(safeNext('/login')).toBe('/');
    expect(safeNext(null)).toBe('/');
  });

  it('lit un cookie parmi d’autres', () => {
    expect(readCookie('a=1; dhub_session=abc.def; b=2', 'dhub_session')).toBe('abc.def');
    expect(readCookie(null, 'x')).toBeNull();
  });

  it('jeton : valide avant expiration, invalide après', async () => {
    const exp = Math.floor(NOW / 1000) + 60;
    const token = await createSessionToken(env, exp);
    expect(await verifySessionToken(env, token, NOW)).toBe(true);
    expect(await verifySessionToken(env, token, NOW + 61_000)).toBe(false);
    expect(await verifySessionToken(env, 'n.importe.quoi', NOW)).toBe(false);
  });
});
