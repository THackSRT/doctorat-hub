/**
 * Middleware Vercel : s'exécute avant chaque requête, y compris pour les fichiers statiques.
 * Toute la logique est dans server/auth.ts (testée par server/auth.test.ts).
 *
 * Variables d'environnement requises (Vercel → Settings → Environment Variables) :
 *   AUTH_PASSWORD  mot de passe d'accès
 *   AUTH_SECRET    clé de signature des sessions, au moins 32 caractères aléatoires
 */
import { next } from '@vercel/functions/middleware';
import { handleRequest, NO_INDEX } from './server/auth.js';

declare const process: { env: Record<string, string | undefined> };

export const config = { matcher: '/:path*' };

export default async function middleware(request: Request): Promise<Response> {
  const response = await handleRequest(request, {
    password: process.env.AUTH_PASSWORD,
    secret: process.env.AUTH_SECRET,
  });
  return response ?? next({ headers: { 'X-Robots-Tag': NO_INDEX } });
}
