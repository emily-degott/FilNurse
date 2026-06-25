import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface StepItem {
  title: string;
  description: string;
}

// B2B-SaaS-CRM-Positionierung (RA-8042-Pivot): FilNurse vermittelt nicht
// selbst, sondern stellt DMW-lizenzierten Agenturen das CRM-Werkzeug, mit dem
// sie ihre eigenen Kandidaten verwalten und Kliniken als Partner anbinden.
const HOW_IT_WORKS_STEPS: StepItem[] = [
  {
    title: 'Agentur wird angebunden',
    description:
      'Der FilNurse-Operator richtet eurer DMW-lizenzierten Agentur einen Zugang ein.',
  },
  {
    title: 'Kandidaten im CRM verwalten',
    description:
      'Eure Agentur pflegt Profile, Dokumente und Status eurer Pflegekräfte zentral im System.',
  },
  {
    title: 'Klinikpartner gewinnen',
    description:
      'Kliniken melden ihren Bedarf, eure Agentur vermittelt passende Kandidaten direkt.',
  },
];

const AGENCY_BENEFITS = [
  'Zentrales CRM für alle Kandidaten — Profile, Dokumente, Lizenzen, Status',
  'Automatischer Case-Workflow vom Entwurf bis zur Vermittlung',
  'Volle Datenhoheit: nur eure Agentur sieht und verwaltet eure Kandidaten',
];

const HOSPITAL_BENEFITS = [
  'Direkter Kontakt zu lizenzierten Vermittlungsagenturen statt anonymer Bewerbungen',
  'Anforderungen strukturiert melden — Fachrichtung, Starttermin, Qualifikation',
  'Zusammenarbeit ausschließlich über geprüfte Agenturpartner (RA 8042-konform)',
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
          Das SaaS-CRM für lizenzierte Vermittlungsagenturen — verwaltet eure
          Pflegekräfte-Kandidaten zentral und vermittelt sie an deutsche
          Krankenhäuser.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/#fuer-agenturen">
            <Button size="lg" className="w-full sm:w-auto">
              Für Agenturen
            </Button>
          </Link>
          <Link to="/register">
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              Für Kliniken
            </Button>
          </Link>
        </div>
      </section>

      <section className="border-t border-border bg-secondary/40 px-4 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Wie es funktioniert
          </h2>
          <div className="mt-10">
            <Card>
              <CardContent className="pt-6">
                <StepList steps={HOW_IT_WORKS_STEPS} />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="fuer-agenturen" className="border-t border-border px-4 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Für Agenturen
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
            Euer lizenziertes Recruiting-Geschäft, digitalisiert: FilNurse ist das
            CRM, mit dem ihr eure Kandidaten verwaltet und Klinikpartnerschaften
            aufbaut — ohne dass FilNurse selbst vermittelt.
          </p>
          <div className="mt-8">
            <BenefitList items={AGENCY_BENEFITS} />
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            Agentur-Zugänge werden vom FilNurse-Team eingerichtet.{' '}
            <a href="mailto:kontakt@filnurse.example" className="font-medium text-primary hover:underline">
              Kontakt aufnehmen
            </a>
          </p>
        </div>
      </section>

      <section id="fuer-kliniken" className="border-t border-border bg-secondary/40 px-4 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Für Kliniken
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
            Strukturierter Zugang zu lizenzierten Agenturpartnern und ihren
            geprüften Pflegekräften.
          </p>
          <div className="mt-8">
            <BenefitList items={HOSPITAL_BENEFITS} />
          </div>
          <Link to="/register" className="mt-8 inline-block">
            <Button variant="outline">Für Kliniken registrieren</Button>
          </Link>
        </div>
      </section>

      <section className="border-t border-border px-4 py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            RA 8042-konform
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            FilNurse tritt nicht als Arbeitsvermittler auf. Die Plattform ist ein
            reines SaaS-CRM-Werkzeug für DMW-lizenzierte Agenturen, die nach
            philippinischem Recht (RA 8042) für die Vermittlung verantwortlich
            bleiben.
          </p>
        </div>
      </section>
    </main>
  );
}
