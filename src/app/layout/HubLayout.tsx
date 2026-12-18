import { Outlet } from 'react-router-dom';

/** Mise en page des pages propres au hub (accueil, réglages). */
export function HubLayout() {
  return (
    <main className="app-main">
      <Outlet />
    </main>
  );
}
