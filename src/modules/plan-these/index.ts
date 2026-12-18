import { lazy } from 'react';
import { defineModule } from '@/core/module';
import { MODULE_ID } from './store';

/** Module « Plan de thèse » : déclaration lue par le registre du hub. */
export const planTheseModule = defineModule({
  id: MODULE_ID,
  name: 'Plan de thèse',
  description: 'Checklist des livrables du contrat et suivi mensuel, pour finir la thèse dans les temps.',
  icon: 'flag',
  version: '1.0.0',
  status: 'stable',
  routes: [
    { path: '', Component: lazy(() => import('./pages/DashboardPage')) },
    { path: 'livrables', Component: lazy(() => import('./pages/DeliverablesPage')) },
    { path: 'mensuel', Component: lazy(() => import('./pages/MonthlyPage')) },
    { path: 'reperes', Component: lazy(() => import('./pages/ReferencesPage')) },
    { path: 'reglages', Component: lazy(() => import('./pages/SettingsPage')) },
  ],
  nav: [
    { path: '', label: 'Tableau de bord', shortLabel: 'Accueil', icon: 'chart' },
    { path: 'livrables', label: 'Livrables', icon: 'checklist' },
    { path: 'mensuel', label: 'Suivi mensuel', shortLabel: 'Mensuel', icon: 'calendar' },
    { path: 'reperes', label: 'Repères', icon: 'book' },
    { path: 'reglages', label: 'Réglages', icon: 'sliders' },
  ],
  Widget: lazy(() => import('./components/HomeWidget')),
});
