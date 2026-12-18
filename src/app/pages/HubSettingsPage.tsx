import { useRef } from 'react';
import { Card, PageHeader, Segmented } from '@/core/ui/components';
import { Icon } from '@/core/ui/Icon';
import { toast } from '@/core/ui/toast';
import { useInstallPrompt } from '@/core/pwa/useInstallPrompt';
import { clearNamespace, downloadFile, exportAll, importAll, isBackup } from '@/core/storage';
import { toISODate } from '@/core/date';
import { modules } from '../registry';
import { useHub, type ThemePref } from '../hubStore';

export function HubSettingsPage() {
  const { theme, setTheme } = useHub();
  const fileRef = useRef<HTMLInputElement>(null);
  const { canInstall, installed, isIOS, install } = useInstallPrompt();

  const onExport = () => {
    const backup = exportAll();
    downloadFile(
      `doctorat-hub-sauvegarde-${toISODate(new Date())}.json`,
      JSON.stringify(backup, null, 2),
      'application/json',
    );
    toast('Sauvegarde téléchargée');
  };

  const onImport = async (file: File) => {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isBackup(parsed)) throw new Error('Ce fichier n’est pas une sauvegarde Doctorat Hub.');
      if (!confirm('Remplacer les données de cet appareil par celles de la sauvegarde ?')) return;
      const n = importAll(parsed);
      toast(`${n} élément(s) restauré(s)`);
      setTimeout(() => location.reload(), 600);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Import impossible');
    }
  };

  return (
    <div className="stack">
      <PageHeader title="Réglages du hub" lead="Préférences communes à toutes les applications." />

      <Card title="Apparence">
        <Segmented<ThemePref>
          label="Thème"
          value={theme}
          onChange={setTheme}
          options={[
            { value: 'auto', label: 'Système' },
            { value: 'light', label: 'Clair' },
            { value: 'dark', label: 'Sombre' },
          ]}
        />
      </Card>

      <Card title="Sauvegarde des données">
        <p className="muted small" style={{ marginTop: 0 }}>
          Les données sont enregistrées uniquement dans ce navigateur. Exportez-les régulièrement pour les
          conserver ou les transférer vers un autre appareil.
        </p>
        <div className="row">
          <button className="btn" type="button" onClick={onExport}>
            <Icon name="download" size={16} /> Exporter tout
          </button>
          <button className="btn btn--ghost" type="button" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={16} /> Importer
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onImport(f);
              e.target.value = '';
            }}
          />
        </div>
      </Card>

      <Card title="Installation">
        {installed ? (
          <p className="muted small" style={{ margin: 0 }}>L'application est installée sur cet appareil.</p>
        ) : canInstall ? (
          <button className="btn" type="button" onClick={() => void install()}>
            <Icon name="install" size={16} /> Installer Doctorat Hub
          </button>
        ) : (
          <p className="muted small" style={{ margin: 0 }}>
            {isIOS
              ? 'Sur iPhone ou iPad : bouton Partager, puis « Sur l’écran d’accueil ».'
              : 'Utilisez le menu du navigateur : « Installer l’application » ou « Ajouter à l’écran d’accueil ».'}
          </p>
        )}
      </Card>

      {!import.meta.env.DEV && (
        <Card title="Session">
          <p className="muted small" style={{ marginTop: 0 }}>
            L'accès au hub est protégé par mot de passe. La session dure 30 jours sur cet appareil.
          </p>
          <a className="btn btn--ghost" href="/logout">
            Se déconnecter
          </a>
        </Card>
      )}

      <Card title="Applications installées">
        <ul className="list">
          {modules.map((m) => (
            <li key={m.id} className="row" style={{ padding: '10px 0', justifyContent: 'space-between' }}>
              <span className="row">
                <Icon name={m.icon} size={18} />
                <strong>{m.name}</strong>
                <span className="muted small">v{m.version}</span>
              </span>
              <button
                className="btn btn--danger"
                type="button"
                onClick={() => {
                  if (!confirm(`Effacer toutes les données de « ${m.name} » sur cet appareil ?`)) return;
                  clearNamespace(m.id);
                  location.reload();
                }}
              >
                <Icon name="trash" size={16} /> Effacer les données
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
