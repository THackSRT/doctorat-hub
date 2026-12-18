import { useRegisterSW } from 'virtual:pwa-register/react';

/** Annonce qu'une nouvelle version est disponible ou que l'app fonctionne hors ligne. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Vérifie les mises à jour toutes les heures quand l'app reste ouverte.
      if (registration) setInterval(() => void registration.update(), 60 * 60 * 1000);
    },
  });

  if (!needRefresh && !offlineReady) return null;

  return (
    <div className="banner" role="alert">
      <span className="banner__text">
        {needRefresh
          ? 'Une nouvelle version est disponible.'
          : 'L’application est prête à fonctionner hors ligne.'}
      </span>
      {needRefresh && (
        <button className="btn" type="button" onClick={() => void updateServiceWorker(true)}>
          Mettre à jour
        </button>
      )}
      <button
        className="btn btn--ghost"
        type="button"
        onClick={() => {
          setNeedRefresh(false);
          setOfflineReady(false);
        }}
      >
        Fermer
      </button>
    </div>
  );
}
