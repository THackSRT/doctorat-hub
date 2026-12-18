/**
 * Stockage local, cloisonné par module.
 *
 * Chaque module persiste ses données sous la clé `dhub:<id>` (voir storageKey).
 * Le hub peut ainsi exporter / importer toutes les données en un seul fichier,
 * ou effacer celles d'un seul module, sans connaître leur structure.
 * Les données restent sur l'appareil : rien n'est envoyé sur un serveur.
 */
export const STORAGE_PREFIX = 'dhub:';
export const BACKUP_APP = 'doctorat-hub';
export const BACKUP_FORMAT = 1;

export const storageKey = (namespace: string): string => `${STORAGE_PREFIX}${namespace}`;

export interface Backup {
  app: typeof BACKUP_APP;
  format: number;
  exportedAt: string;
  data: Record<string, unknown>;
}

function ownKeys(storage: Storage): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
  }
  return keys.sort();
}

export function exportAll(storage: Storage = localStorage): Backup {
  const data: Record<string, unknown> = {};
  for (const key of ownKeys(storage)) {
    const raw = storage.getItem(key);
    if (raw === null) continue;
    try {
      data[key] = JSON.parse(raw);
    } catch {
      data[key] = raw;
    }
  }
  return { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: new Date().toISOString(), data };
}

export function isBackup(value: unknown): value is Backup {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<Backup>;
  return v.app === BACKUP_APP && typeof v.format === 'number' && !!v.data && typeof v.data === 'object';
}

/** Remplace les données du hub par celles de la sauvegarde. Renvoie le nombre de clés restaurées. */
export function importAll(backup: Backup, storage: Storage = localStorage): number {
  if (backup.format > BACKUP_FORMAT) {
    throw new Error('Sauvegarde créée par une version plus récente de l’application.');
  }
  let count = 0;
  for (const [key, value] of Object.entries(backup.data)) {
    if (!key.startsWith(STORAGE_PREFIX)) continue;
    storage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    count++;
  }
  return count;
}

export function clearNamespace(namespace: string, storage: Storage = localStorage): void {
  storage.removeItem(storageKey(namespace));
}

/** Déclenche le téléchargement d'un fichier généré dans le navigateur. */
export function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
