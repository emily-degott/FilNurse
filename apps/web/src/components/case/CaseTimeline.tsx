import { useState } from 'react';
import { Check, CircleDot, FileCheck2, GraduationCap, Hospital, PlaneTakeoff, Stamp } from 'lucide-react';
import type { CaseStatus } from '@/api/agency';
import { useLocale } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface Phase {
  key: string;
  titleKey: 'timeline.phase1' | 'timeline.phase2' | 'timeline.phase3' | 'timeline.phase4' | 'timeline.phase5' | 'timeline.phase6';
  icon: typeof Check;
  estimate: string;
  whatHappens: string;
  whoResponsible: string;
}

// Zeitschätzungen aus 08-meta-spec-service-scope-pricing.md Abschnitt 2/4.3 —
// Richtwerte, keine Zusage.
const PHASES: Phase[] = [
  {
    key: 'documents',
    titleKey: 'timeline.phase1',
    icon: FileCheck2,
    estimate: '—',
    whatHappens: 'Die Agentur stellt alle Stadium-1-Bewerbungsunterlagen vollständig zusammen.',
    whoResponsible: 'Agentur',
  },
  {
    key: 'review',
    titleKey: 'timeline.phase2',
    icon: CircleDot,
    estimate: '5–10 Tage',
    whatHappens: 'FilNurse prüft die Unterlagen auf Vollständigkeit und Plausibilität.',
    whoResponsible: 'FilNurse',
  },
  {
    key: 'match',
    titleKey: 'timeline.phase3',
    icon: Hospital,
    estimate: '—',
    whatHappens: 'Der Kandidat wird einer passenden Klinik vorgeschlagen.',
    whoResponsible: 'Agentur + Klinik',
  },
  {
    key: 'recognition',
    titleKey: 'timeline.phase4',
    icon: GraduationCap,
    estimate: '3–6 Monate',
    whatHappens: 'Anerkennungsbehörde des Ziel-Bundeslandes prüft Abschluss und Unterlagen; Sprachkurs läuft meist parallel.',
    whoResponsible: 'Kandidat + Agentur',
  },
  {
    key: 'visa',
    titleKey: 'timeline.phase5',
    icon: Stamp,
    estimate: '4–8 Wochen',
    whatHappens: 'Anerkennungsvisum wird bei der Botschaft Manila beantragt und bearbeitet.',
    whoResponsible: 'Kandidat',
  },
  {
    key: 'start',
    titleKey: 'timeline.phase6',
    icon: PlaneTakeoff,
    estimate: '—',
    whatHappens: 'Einreise und Arbeitsantritt bei der Klinik.',
    whoResponsible: 'Klinik',
  },
];

function activePhaseIndex(status: CaseStatus): number {
  switch (status) {
    case 'draft':
      return 0;
    case 'submitted':
    case 'in_review':
    case 'changes_requested':
      return 1;
    case 'approved':
    case 'visible_to_hospitals':
      return 2;
    case 'matched':
      return 3;
    case 'placed':
      return 5;
    case 'withdrawn':
    case 'rejected':
      return -1;
    default:
      return 0;
  }
}

function phaseStatus(index: number, activeIndex: number): 'done' | 'active' | 'pending' {
  if (activeIndex < 0) return 'pending';
  if (index < activeIndex) return 'done';
  if (index === activeIndex) return 'active';
  return 'pending';
}

export function CaseTimeline({ status, compact = false }: { status: CaseStatus; compact?: boolean }) {
  const { t } = useLocale();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const activeIndex = activePhaseIndex(status);

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-foreground">{t('timeline.title')}</h3>
      <div className={cn('flex flex-col gap-2', !compact && 'sm:flex-row sm:items-start sm:gap-1')}>
        {PHASES.map((phase, index) => {
          const state = phaseStatus(index, activeIndex);
          const Icon = phase.icon;
          return (
            <div key={phase.key} className="flex flex-1 flex-col">
              <button
                type="button"
                onClick={() => setOpenIndex((current) => (current === index ? null : index))}
                className={cn(
                  'flex flex-1 flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors',
                  state === 'active' && 'border-primary bg-primary/10',
                  state === 'done' && 'border-border bg-accent/40',
                  state === 'pending' && 'border-border bg-card',
                )}
              >
                <Icon
                  className={cn(
                    'h-5 w-5',
                    state === 'active' ? 'text-primary' : state === 'done' ? 'text-foreground' : 'text-muted-foreground',
                  )}
                />
                <span className="text-xs font-medium text-foreground">{t(phase.titleKey)}</span>
                <span className="text-[11px] text-muted-foreground">{phase.estimate}</span>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {state === 'done' ? t('timeline.statusDone') : state === 'active' ? t('timeline.statusActive') : t('timeline.statusPending')}
                </span>
              </button>
              {openIndex === index && (
                <div className="mt-2 rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground">
                  <p>
                    <span className="font-semibold text-foreground">{t('timeline.whatHappens')}</span> {phase.whatHappens}
                  </p>
                  <p className="mt-1">
                    <span className="font-semibold text-foreground">{t('timeline.whoResponsible')}</span> {phase.whoResponsible}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
