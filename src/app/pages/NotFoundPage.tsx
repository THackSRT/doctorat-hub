import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="card">
      <h1 className="page-title">Page introuvable</h1>
      <p className="muted">Cette adresse ne correspond à aucune application.</p>
      <Link className="btn" to="/">Retour à l'accueil</Link>
    </div>
  );
}
