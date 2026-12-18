import { isRouteErrorResponse, useRouteError } from 'react-router-dom';

/** Filet de sécurité : une erreur dans un module n'empêche pas de revenir au hub. */
export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Erreur inconnue';
  return (
    <main className="app-main">
      <div className="card">
        <h1 className="page-title">Une erreur est survenue</h1>
        <p className="muted small">{message}</p>
        <div className="row">
          <a className="btn" href="/">Retour à l'accueil</a>
          <button className="btn btn--ghost" type="button" onClick={() => location.reload()}>
            Recharger
          </button>
        </div>
      </div>
    </main>
  );
}
