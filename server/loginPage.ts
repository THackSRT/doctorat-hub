/** Pages HTML autonomes (aucun script, aucune ressource externe) servies par le middleware. */

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const STYLE = `
:root{color-scheme:light;--page:#f9f9f9;--surface:#fff;--ink:#191919;--ink2:#666;--border:rgba(11,11,11,.12);--accent:#2370cd;--accentInk:#fff;--crit:#b42324}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--page:#0b0b0b;--surface:#191919;--ink:#efefef;--ink2:#9c9c9c;--border:rgba(255,255,255,.12);--accent:#338ced;--accentInk:#0b0b0b;--crit:#eb6263}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:var(--page);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.45}
main{width:min(380px,100%);background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:28px 24px}
.logo{width:44px;height:44px;border-radius:11px;background:var(--accent);display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:11px;margin-bottom:16px}
.logo span{background:#fff;border-radius:3px}
h1{font-size:1.3rem;margin:0 0 4px}
p{margin:0 0 18px;color:var(--ink2);font-size:.92rem}
label{display:block;font-size:.85rem;color:var(--ink2);margin-bottom:6px}
input{width:100%;font:inherit;color:inherit;padding:10px 12px;border-radius:8px;border:1px solid var(--border);background:var(--page)}
input:focus{outline:2px solid var(--accent);outline-offset:1px}
button{margin-top:14px;width:100%;font:inherit;font-weight:600;padding:10px 14px;border-radius:8px;border:0;background:var(--accent);color:var(--accentInk);cursor:pointer}
.error{color:var(--crit);font-size:.88rem;margin:10px 0 0}
`;

function page(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>${escapeHtml(title)}</title>
<link rel="icon" href="/icons/favicon.svg" type="image/svg+xml">
<style>${STYLE}</style>
</head>
<body>
<main>
<div class="logo" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
${body}
</main>
</body>
</html>`;
}

export function renderLoginPage({ next, error = false }: { next: string; error?: boolean }): string {
  return page(
    'Connexion · Doctorat Hub',
    `<h1>Doctorat Hub</h1>
<p>Espace privé. Saisissez le mot de passe pour continuer.</p>
<form method="post" action="/login">
<input type="hidden" name="next" value="${escapeHtml(next)}">
<label for="password">Mot de passe</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
${error ? '<p class="error" role="alert">Mot de passe incorrect.</p>' : ''}
<button type="submit">Se connecter</button>
</form>`,
  );
}

export function renderMessagePage(title: string, message: string): string {
  return page(`${title} · Doctorat Hub`, `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p>`);
}
