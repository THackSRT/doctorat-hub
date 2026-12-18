import { assertUniqueModules, type AppModule } from '@/core/module';
import { planTheseModule } from '@/modules/plan-these';

/** Segments d'URL utilisés par le hub lui-même : interdits comme id de module. */
export const RESERVED_IDS = ['reglages'];

/**
 * Registre des applications de la super-app.
 * Pour brancher une nouvelle application : l'importer et l'ajouter ici.
 * L'ordre du tableau est l'ordre d'affichage sur l'accueil.
 */
export const modules: AppModule[] = [planTheseModule];

assertUniqueModules(modules, RESERVED_IDS);

export const findModule = (id: string | undefined): AppModule | undefined =>
  modules.find((m) => m.id === id);
