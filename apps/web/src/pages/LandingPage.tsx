import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface StepItem {
  title: string;
  description: string;
}

const NURSE_STEPS: StepItem[] = [
  { title: 'Profil anlegen', description: 'Qualifikation, Erfahrung, Sprache und Verfügbarkeit einmal hinterlegen.' },
  { title: 'Match erhalten', description: 'Passende Kliniken in Deutschland melden Interesse an deinem Profil.' },
  { title: 'Einsatz starten', description: 'Interview, Zusage, Onboarding — wir begleiten jeden Schritt.' },
];

const HOSPITAL_STEPS: StepItem[] = [
  { title: 'Bedarf melden', description: 'Fachrichtung, Starttermin und gewünschte Qualifikationen angeben.' },
  { title: 'Kandidaten erhalten', description: 'Vorgeprüfte Pflegekräfte, die zu deinem Anforderungsprofil passen.' },
  { title: 'Auswahl treffen', description: 'Interviews führen und die passende Pflegekraft einstellen.' },
];

const NURSE_BENEFITS = [
  'Bewerbungsunterlagen einmal einreichen, für mehrere Kliniken sichtbar',
  'Transparenter Status jederzeit einsehbar — kein Rätselraten',
  'Persönliche Begleitung durch ein Operator-Team statt anonymer Formulare',
];

const HOSPITAL_BENEFITS = [
  'Vorgeprüfte Profile statt unstrukturierter Bewerbungen',
  'Filter nach Qualifikation, Erfahrung, Sprachlevel und Verfügbarkeit',
  'Strukturierter Interview- und Entscheidungsprozess',
];

function StepList({ steps }: { steps: StepItem[] }) {
  return (
    <ol className="flex flex-col gap-6">
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-base font-semibold text-primary">
            {index + 1}
          </div>
          <div>
            <p className="font-semibold text-foreground">{step.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function BenefitList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            ✓
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function LandingPage() {
  return (
    <main>
      <section className="px-4 pb-16 pt-16 text-center md:pt-24">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
          <span className="text-2xl">🩺</span>
        </div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground md:text-5xl">
          FilNurse
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground md:text-lg">
          FilNurse vermittelt qualifizierte Pflegekräfte aus den Philippinen an deutsche
          Krankenhäuser — transparent, geprüft, persönlich begleitet.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/register?role=nurse">
            <Button size="lg" className="w-full sm:w-auto">
              Als Pflegekraft bewerben
            </Button>
          </Link>
          <Link to="/register?role=hospital">
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              Pflegepersonal finden
            </Button>
          </Link>
        </div>
      </section>

      <section className="border-t border-border bg-secondary/40 px-4 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Wie es funktioniert
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Für Pflegekräfte
                </CardTitle>
              </CardHeader>
              <CardContent>
                <StepList steps={NURSE_STEPS} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Für Kliniken
                </CardTitle>
              </CardHeader>
              <CardContent>
                <StepList steps={HOSPITAL_STEPS} />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="fuer-pflegekraefte" className="border-t border-border px-4 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Für Pflegekräfte
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
            FilNurse macht den Weg nach Deutschland einfacher und transparenter.
          </p>
          <div className="mt-8">
            <BenefitList items={NURSE_BENEFITS} />
          </div>
          <Link to="/register?role=nurse" className="mt-8 inline-block">
            <Button>Als Pflegekraft bewerben</Button>
          </Link>
        </div>
      </section>

      <section id="fuer-kliniken" className="border-t border-border bg-secondary/40 px-4 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Für Kliniken
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
            Strukturierter Zugang zu vorgeprüften, qualifizierten Pflegekräften.
          </p>
          <div className="mt-8">
            <BenefitList items={HOSPITAL_BENEFITS} />
          </div>
          <Link to="/register?role=hospital" className="mt-8 inline-block">
            <Button variant="outline">Pflegepersonal finden</Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
