import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Icon } from '@/core/ui/Icon';
import { Toaster } from '@/core/ui/toast';
import { UpdatePrompt } from '@/core/pwa/UpdatePrompt';
import { useInstallPrompt } from '@/core/pwa/useInstallPrompt';
import { findModule } from '../registry';
import { useHub } from '../hubStore';

/** Coquille commune : en-tête, thème, mises à jour PWA, notifications. */
export function Shell() {
  const { pathname } = useLocation();
  const current = findModule(pathname.split('/')[1]);
  const theme = useHub((s) => s.theme);
  const { canInstall, install } = useInstallPrompt();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.title = current ? `${current.name} · Doctorat Hub` : 'Doctorat Hub';
  }, [current]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={current ? 'has-bottomnav-page' : undefined}>
      <header className="app-header">
        <div className="app-header__inner">
          <Link to="/" className="brand" aria-label="Accueil Doctorat Hub">
            <span className="brand__logo">
              <Icon name="grid" size={18} />
            </span>
            <span className={current ? 'brand__name hide-sm' : 'brand__name'}>Doctorat Hub</span>
          </Link>
          {current ? <span className="app-header__title">{current.name}</span> : <span style={{ flex: 1 }} />}
          <div className="app-header__actions">
            {canInstall && (
              <button className="icon-btn" type="button" onClick={() => void install()} title="Installer l'application">
                <Icon name="install" />
                <span className="sr-only">Installer l'application</span>
              </button>
            )}
            <Link className="icon-btn" to="/reglages" title="Réglages du hub">
              <Icon name="sliders" />
              <span className="sr-only">Réglages du hub</span>
            </Link>
          </div>
        </div>
      </header>
      <Outlet />
      <UpdatePrompt />
      <Toaster />
    </div>
  );
}
