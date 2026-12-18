# doctorat-hub

Super-app **PWA** (React + TypeScript + Vite) qui regroupe les outils de suivi du doctorat.
Chaque outil est un **module** indépendant, branché sur un hub commun (navigation, thème,
installation, mises à jour, sauvegarde). Première application : **Plan de thèse**, la checklist
des livrables du contrat avec frise, échéances, suivi mensuel et export agenda.

- Installable sur ordinateur et mobile, fonctionne hors ligne.
- Responsive : onglets sur grand écran, barre de navigation en bas sur mobile.
- Thème clair / sombre (système ou forcé).
- Données stockées **uniquement dans le navigateur** (`localStorage`), export/import JSON.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # tests unitaires (Vitest)
npm run build      # vérification des types + build de production dans dist/
npm run preview    # sert dist/ sur http://localhost:4173 (service worker actif)
```

Node 20+ recommandé.

## Architecture

```
src/
  main.tsx                 point d'entrée
  app/                     le hub (ne connaît les modules que via le registre)
    registry.ts            liste des applications branchées
    router.tsx             routes générées : /<id-module>/<page>
    hubStore.ts            préférences globales (thème)
    layout/                Shell (en-tête), HubLayout, ModuleLayout (navigation du module)
    pages/                 accueil-lanceur, réglages du hub, 404, erreur
  core/                    briques partagées, sans dépendance vers les modules
    module.ts              contrat AppModule + defineModule()
    storage.ts             stockage cloisonné « dhub:<id> », export/import, téléchargements
    date.ts                dates calendaires (ISO, mois, formats FR)
    ui/                    Icon, Card, StatTile, ProgressBar, StatusChip, Segmented, toast
    pwa/                   installation (beforeinstallprompt) et bannière de mise à jour
  styles/                  tokens.css (couleurs clair/sombre), global.css
  modules/
    plan-these/            module « Plan de thèse »
      index.ts             déclaration du module (pages, navigation, widget)
      data/                plan des livrables et repères (contenu modifiable)
      domain.ts            logique métier pure (échéances, statuts) + domain.test.ts
      ics.ts               export iCalendar
      store.ts             état persistant (Zustand, versionné)
      components/, pages/  interface du module
```

Règles :

- **`core/` ne dépend jamais d'`app/` ni des `modules/`.** Les modules dépendent de `core/` ;
  le hub dépend de `core/` et du registre.
- Un module ne lit pas les données d'un autre module.
- Chaque page de module est chargée à la demande (`React.lazy`) : ajouter des applications
  n'alourdit pas le démarrage.
- La logique métier est en fonctions pures, testées sans navigateur.

## Ajouter une application

1. Créer `src/modules/<mon-app>/index.ts` :

   ```ts
   import { lazy } from 'react';
   import { defineModule } from '@/core/module';

   export const monAppModule = defineModule({
     id: 'mon-app',                       // kebab-case : URL /mon-app et stockage dhub:mon-app
     name: 'Mon application',
     description: 'À quoi elle sert, en une phrase.',
     icon: 'book',                        // nom d'icône de core/ui/Icon.tsx
     version: '0.1.0',
     status: 'beta',
     routes: [{ path: '', Component: lazy(() => import('./pages/HomePage')) }],
     nav: [{ path: '', label: 'Accueil', icon: 'home' }],
     Widget: lazy(() => import('./components/Widget')),   // optionnel : résumé sur l'accueil du hub
   });
   ```

2. L'ajouter dans `src/app/registry.ts` :

   ```ts
   export const modules: AppModule[] = [planTheseModule, monAppModule];
   ```

3. Persister ses données avec `storageKey('mon-app')` (voir `modules/plan-these/store.ts`) :
   elles seront incluses dans la sauvegarde globale et effaçables depuis les réglages du hub.

Le hub vérifie au démarrage que les identifiants sont uniques et que chaque module a une page d'accueil.

## Déployer sur Vercel

Le dépôt contient `vercel.json` (framework Vite, sortie `dist/`, réécriture SPA, en-têtes du
service worker). Il suffit d'importer le dépôt GitHub dans Vercel, ou :

```bash
npm i -g vercel
vercel          # aperçu
vercel --prod   # production
```

## Données et confidentialité

Les données (tâches cochées, notes, suivi mensuel) restent dans le navigateur de l'appareil :
rien n'est envoyé à un serveur. Elles ne se synchronisent donc pas entre appareils : utiliser
**Réglages du hub → Exporter tout / Importer**. Effacer les données du site dans le navigateur
les supprime : exporter régulièrement.

Le contenu du plan (`src/modules/plan-these/data/`) est publié avec le site : ne pas y mettre
d'informations personnelles ou confidentielles.

## Icônes

`npm run icons` régénère les icônes PNG de `public/icons/` (nécessite Python et Pillow).
