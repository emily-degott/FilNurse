import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocale } from '@/lib/i18n';

const AGENCY_FEATURES = [
  'CRM Kandidatenverwaltung',
  'Dokument-Tracking',
  'Case-Workflow',
  'Rechnungs-CRM',
  'Preise ab €149/Monat',
];

const HOSPITAL_FEATURES = [
  'Bedarfs-Anfragen an Agenturen',
  'Agentur-Verzeichnis',
  'Kooperationshistorie',
  'Kostenlose Nutzung',
];

const FILNURSE_FEATURES = [
  'DMW-Lizenz-Verifikation',
  'Dokument-Vollständigkeit',
  'Timeline-Monitoring',
  'Compliance RA-8042',
];

function ServiceColumn({ titleKey, items }: { titleKey: 'service.agencies.title' | 'service.hospitals.title' | 'service.filnurse.title'; items: string[] }) {
  const { t } = useLocale();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t(titleKey)}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
          {items.map((item) => (
            <li key={item}>• {item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function ServicePage() {
  const { t } = useLocale();

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold text-foreground">{t('service.title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('service.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <ServiceColumn titleKey="service.agencies.title" items={AGENCY_FEATURES} />
        <ServiceColumn titleKey="service.hospitals.title" items={HOSPITAL_FEATURES} />
        <ServiceColumn titleKey="service.filnurse.title" items={FILNURSE_FEATURES} />
      </div>
    </main>
  );
}
