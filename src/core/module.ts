import type { ComponentType } from 'react';
import type { IconName } from './ui/Icon';

/**
 * Contrat d'un module (une « application » de la super-app).
 *
 * Un module est autonome : il déclare ses pages, sa navigation, son icône et,
 * optionnellement, un widget affiché sur l'accueil du hub. Il garde ses données
 * sous son propre espace de stockage (voir core/storage.ts, clé = id).
 *
 * Pour ajouter une application : créer src/modules/<id>/index.ts qui exporte
 * defineModule({...}), puis l'ajouter au tableau de src/app/registry.ts.
 */
export interface ModuleRoute {
  /** Chemin relatif à la racine du module ; '' = page d'accueil du module. */
  path: string;
  /** Page (de préférence chargée à la demande avec React.lazy). */
  Component: ComponentType;
}

export interface ModuleNavItem {
  /** Chemin relatif ; '' = page d'accueil du module. */
  path: string;
  label: string;
  /** Libellé court pour la barre de navigation mobile. */
  shortLabel?: string;
  icon: IconName;
}

export interface AppModule {
  /** Identifiant unique, en kebab-case : segment d'URL et espace de stockage. */
  id: string;
  name: string;
  description: string;
  icon: IconName;
  version: string;
  /** Statut affiché sur la tuile de l'accueil. */
  status?: 'stable' | 'beta';
  routes: ModuleRoute[];
  nav: ModuleNavItem[];
  /** Résumé affiché dans la tuile du module sur l'accueil du hub. */
  Widget?: ComponentType;
}

const ID_PATTERN = /^[a-z][a-z0-9-]*$/;

/** Déclare un module et vérifie sa cohérence au démarrage. */
export function defineModule(module: AppModule): AppModule {
  if (!ID_PATTERN.test(module.id)) {
    throw new Error(`Module id invalide « ${module.id} » : utiliser le kebab-case.`);
  }
  if (!module.routes.some((r) => r.path === '')) {
    throw new Error(`Le module « ${module.id} » doit déclarer une page d'accueil (path '').`);
  }
  return module;
}

/** Vérifie qu'aucun identifiant n'est utilisé deux fois ni réservé par le hub. */
export function assertUniqueModules(modules: AppModule[], reserved: string[] = []): void {
  const seen = new Set(reserved);
  for (const m of modules) {
    if (seen.has(m.id)) throw new Error(`Identifiant de module en double ou réservé : « ${m.id} ».`);
    seen.add(m.id);
  }
}
