import { Card, PageHeader } from '@/core/ui/components';
import { REPERES } from '../data/reperes';
import '../plan.css';

export default function ReferencesPage() {
  return (
    <div className="stack">
      <PageHeader title="Repères" lead="Les règles à garder en tête pendant toute la thèse." />
      <div className="grid-2">
        {REPERES.map((section) => (
          <Card key={section.title} title={section.title} className="pt-ref">
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
