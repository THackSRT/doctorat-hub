import { Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/core/ui/Icon';
import { PageHeader } from '@/core/ui/components';
import { modules } from '../registry';

/** Accueil du hub : lanceur d'applications, chacune avec son widget de résumé. */
export function HomePage() {
  return (
    <div className="stack">
      <PageHeader
        title="Mes applications"
        lead="Les outils de suivi du doctorat. Les données restent sur cet appareil."
      />
      <div className="launcher">
        {modules.map((m) => (
          <article key={m.id} className="app-tile">
            <Link to={`/${m.id}`} className="app-tile__head" style={{ textDecoration: 'none', color: 'inherit' }}>
              <span className="app-tile__icon">
                <Icon name={m.icon} size={22} />
              </span>
              <span>
                <span className="app-tile__name">{m.name}</span>
                {m.status === 'beta' && <span className="chip chip--todo" style={{ marginLeft: 8 }}>bêta</span>}
                <p className="app-tile__desc">{m.description}</p>
              </span>
            </Link>
            {m.Widget && (
              <Suspense fallback={<div className="muted small">Chargement…</div>}>
                <m.Widget />
              </Suspense>
            )}
            <div>
              <Link to={`/${m.id}`} className="btn btn--ghost">
                Ouvrir
              </Link>
            </div>
          </article>
        ))}
        <div className="app-tile app-tile--placeholder">
          <Icon name="plus" size={24} />
          <span className="small">D'autres applications viendront s'ajouter ici.</span>
        </div>
      </div>
    </div>
  );
}
