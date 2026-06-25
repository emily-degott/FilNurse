import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import {
  getCandidateStageProgress,
  listCandidates,
  type Candidate,
  type CandidateStageProgress,
} from '@/api/agency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ErrorAlert } from '@/components/ui/alert';
import { useLocale } from '@/lib/i18n';

interface CandidateWithProgress {
  candidate: Candidate;
  progress: CandidateStageProgress;
}

function activeStageLabel(
  progress: CandidateStageProgress,
  t: ReturnType<typeof useLocale>['t'],
): string {
  if (!progress.stage1.complete) return t('documents.stage.1.title');
  if (!progress.stage2.complete) return t('documents.stage.2.title');
  if (!progress.stage3.complete) return t('documents.stage.3.title');
  return t('checklist.complete');
}

function urgentWarningLabel(
  progress: CandidateStageProgress,
  t: ReturnType<typeof useLocale>['t'],
): string | null {
  const warning = progress.stage1.warnings.find(
    (entry) => entry.status === 'expired' || entry.status === 'expiring_soon',
  );
  if (!warning) return null;

  const typeLabel = t(`documents.type.${warning.type}`);
  if (warning.status === 'expired') {
    return `${typeLabel} — ${t('documents.status.expired')}`;
  }
  const days = warning.daysRemaining ?? 0;
  return `${typeLabel} ${t('documents.warning.expires_in_days').replace('{days}', String(days))}`;
}

function CandidateChecklistRow({ candidate, progress }: CandidateWithProgress) {
  const { t } = useLocale();
  const initials = `${candidate.firstName.charAt(0)}${candidate.lastName.charAt(0)}`.toUpperCase();
  const warning = urgentWarningLabel(progress, t);

  return (
    <Link
      to={`/agency/candidates/${candidate.id}`}
      className="flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:bg-accent"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground">
          {candidate.firstName} {candidate.lastName}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <Progress value={progress.overallPercent} className="h-1.5 max-w-[180px]" />
          <span className="text-xs text-muted-foreground">{progress.overallPercent}%</span>
          <Badge variant="secondary" className="text-xs">
            {activeStageLabel(progress, t)}
          </Badge>
        </div>
        {warning && <p className="mt-1 text-xs text-amber-600">⚠ {warning}</p>}
      </div>
    </Link>
  );
}

export function AgencyChecklistPage() {
  const { t } = useLocale();
  const [rows, setRows] = useState<CandidateWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const candidates = await listCandidates();
      const progresses = await Promise.all(
        candidates.map((candidate) => getCandidateStageProgress(candidate.id)),
      );
      setRows(candidates.map((candidate, index) => ({ candidate, progress: progresses[index] })));
    }

    load()
      .catch(() => setError('Kandidaten konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{t('checklist.agency.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('checklist.agency.subtitle')}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('checklist.activeStage')}</CardTitle>
          </CardHeader>
          <CardContent>
            {error && <ErrorAlert>{error}</ErrorAlert>}
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : rows.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('checklist.noCandidates')}</p>
            ) : (
              <div className="flex flex-col gap-2">
                {rows.map(({ candidate, progress }) => (
                  <CandidateChecklistRow key={candidate.id} candidate={candidate} progress={progress} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
