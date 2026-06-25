import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocale } from '@/lib/i18n';

const HOSPITAL_PROVIDES = [
  'Arbeitsvertrag-Entwurf',
  'Wohnungsnachweis (oder Unterstützung bei der Wohnungssuche)',
  'Ansprechpartner für Behördenangelegenheiten',
];

const FILNURSE_REVIEWS = [
  'DMW-Lizenz-Verifikation der vermittelnden Agentur',
  'Dokumenten-Vollständigkeit der Bewerbungsunterlagen',
  'Timeline-Monitoring während Anerkennungsverfahren und Visumantrag',
];

const TIMELINE_OVERVIEW = [
  'Wochen 1–2: FilNurse-Prüfung der Unterlagen, danach Klinik-Match',
  'Monate 1–6: Anerkennungsverfahren läuft parallel zum Sprachkurs',
  'Monate 5–9: Visumantrag (Terminwartezeit + Bearbeitung)',
  'Ab Monat 8–14: realistischer Arbeitsantritt (Richtwert, kein Zusagezeitpunkt)',
];

export function HospitalChecklistPage() {
  const { t } = useLocale();

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{t('checklist.hospital.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('checklist.hospital.subtitle')}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('checklist.hospital.provide.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
              {HOSPITAL_PROVIDES.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('checklist.hospital.review.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
              {FILNURSE_REVIEWS.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('checklist.hospital.timeline.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
              {TIMELINE_OVERVIEW.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
