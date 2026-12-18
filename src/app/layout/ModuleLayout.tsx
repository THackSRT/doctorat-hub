import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import type { AppModule } from '@/core/module';
import { Icon } from '@/core/ui/Icon';

/**
 * Cadre d'une application : navigation propre au module
 * (onglets sur grand écran, barre du bas sur mobile) et chargement à la demande.
 */
export function ModuleLayout({ module }: { module: AppModule }) {
  return (
    <>
      <nav className="module-nav" aria-label={`Navigation ${module.name}`}>
        <div className="module-nav__inner">
          {module.nav.map((item) => (
            <NavLink
              key={item.path}
              to={item.path ? `/${module.id}/${item.path}` : `/${module.id}`}
              end={item.path === ''}
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              <Icon name={item.icon} size={20} />
              <span className="module-nav__long">{item.label}</span>
              <span className="module-nav__short">{item.shortLabel ?? item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
      <main className="app-main has-bottomnav">
        <Suspense fallback={<div className="loading">Chargement…</div>}>
          <Outlet />
        </Suspense>
      </main>
    </>
  );
}
