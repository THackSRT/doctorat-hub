import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { modules } from './registry';
import { Shell } from './layout/Shell';
import { HubLayout } from './layout/HubLayout';
import { ModuleLayout } from './layout/ModuleLayout';
import { HomePage } from './pages/HomePage';
import { HubSettingsPage } from './pages/HubSettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RouteError } from './pages/RouteError';

/** Les routes des modules sont générées à partir du registre : /<id>/<chemin>. */
const moduleRoutes: RouteObject[] = modules.map((m) => ({
  path: m.id,
  element: <ModuleLayout module={m} />,
  children: m.routes.map((r) =>
    r.path === '' ? { index: true, Component: r.Component } : { path: r.path, Component: r.Component },
  ),
}));

export const router = createBrowserRouter([
  {
    element: <Shell />,
    errorElement: <RouteError />,
    children: [
      {
        element: <HubLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'reglages', element: <HubSettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      ...moduleRoutes,
    ],
  },
]);
