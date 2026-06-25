import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/auth/auth.store';
import {
  getAgency,
  getCandidateStageProgress,
  listAgencyInquiries,
  listCandidates,
  listCases,
  type AgencyCase,
  type AgencyOverview,
  type Candidate,
  type CandidateStageProgress,
} from '@/api/agency';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorAlert } from '@/components/ui/alert';
import { CaseTimeline } from '@/components/case/CaseTimeline';
import { useLocale } from '@/lib/i18n';

interface UrgentCandidate {
  candidate: Candidate;
  rank: 0 | 1 | 2;
  label: string;
}

function urgentCandidateInfo(
  candidate: Candidate,
  progress: CandidateStageProgress,
  t: ReturnType<typeof useLocale>['t'],
): UrgentCandidate | null {
  const expired = progress.stage1.warnings.find((warning) => warning.status === 'expired');
  if (expired) {
    return {
      candidate,
      rank: 0,
      label: `${t(`documents.type.${expired.type}`)} — ${t('documents.status.expired')}`,
    };
  }

  const expiringSoon = progress.stage1.warnings.find((warning) => warning.status === 'expiring_soon');
  if (expiringSoon) {
    const days = expiringSoon.daysRemaining ?? 0;
    return {
      candidate,
      rank: 1,
      label: `${t(`documents.type.${expiringSoon.type}`)} ${t('documents.warning.expires_in_days').replace('{days}', String(days))}`,
    };
  }

  if (progress.stage1.missing.length > 0) {
    return {
      candidate,
      rank: 2,
      label: `${t(`documents.type.${progress.stage1.missing[0]}`)} ${t('documents.status.missing').toLowerCase()}`,
    };
  }

  return null;
}

function UrgentCandidatesWidget() {
  const { t } = useLocale();
  const [rows, setRows] = useState<UrgentCandidate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const candidates = await listCandidates();
      const progresses = await Promise.all(
        candidates.map((candidate) => getCandidateStageProgress(candidate.id)),
      );
      const urgent = candidates
        .map((candidate, index) => urgentCandidateInfo(candidate, progresses[index], t))
        .filter((entry): entry is UrgentCandidate => entry !== null)
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 5);
      setRows(urgent);
    }

    load()
      .catch(() => undefined)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-6">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">Keine dringenden Aktionen.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {rows.map(({ candidate, label, rank }) => (
        <Link
          key={candidate.id}
          to={`/agency/candidates/${candidate.id}`}
          className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2 transition-colors hover:bg-accent"
        >
          <span className="font-medium text-foreground">
            {candidate.firstName} {candidate.lastName}
          </span>
          <Badge
            variant="outline"
            className={
              rank === 0
                ? 'border-transparent bg-destructive text-destructive-foreground'
                : rank === 1
                  ? 'border-transparent bg-yellow-100 text-yellow-900'
                  : 'border-transparent bg-muted text-muted-foreground'
            }
          >
            {label}
          </Badge>
        </Link>
      ))}
    </div>
  );
}

const STATUS_LABEL: Record<AgencyOverview['status'], string> = {
  trial: 'Trial',
  active: 'Aktiv',
  suspended: 'Gesperrt',
};

function StatCard({ label, value, to }: { label: string; value: number; to: string }) {
  return (
    <Link to={to}>
      <Card className="transition-colors hover:bg-accent/50">
        <CardHeader className="pb-2">
          <CardDescription>{label}</CardDescription>
          <CardTitle className="text-3xl">{value}</CardTitle>
        </CardHeader>
      </Card>
    </Link>
  );
}

export function AgencyDashboard() {
  const user = useAuthStore((state) => state.user);
  const agencyId = user?.agencyId ?? null;
  const [agency, setAgency] = useState<AgencyOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(agencyId !== null);
  const [cases, setCases] = useState<AgencyCase[]>([]);
  const [openInquiryCount, setOpenInquiryCount] = useState(0);
  const { t } = useLocale();

  useEffect(() => {
    if (!agencyId) return;
    getAgency(agencyId)
      .then(setAgency)
      .catch(() => setError('Agentur-Daten konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, [agencyId]);

  useEffect(() => {
    if (!agencyId) return;
    listCases().then(setCases).catch(() => undefined);
  }, [agencyId]);

  useEffect(() => {
    if (!agencyId) return;
    listAgencyInquiries()
      .then((inquiries) => setOpenInquiryCount(inquiries.filter((i) => i.status === 'open').length))
      .catch(() => undefined);
  }, [agencyId]);

  const openCase = cases.find((c) => !['placed', 'withdrawn', 'rejected'].includes(c.status)) ?? cases[0];

  if (!agencyId) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <ErrorAlert>Kein Agentur-Konto zugeordnet.</ErrorAlert>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (error || !agency) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <ErrorAlert>{error ?? 'Agentur-Daten konnten nicht geladen werden.'}</ErrorAlert>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{agency.name}</CardTitle>
              <Badge variant={agency.status === 'active' ? 'default' : 'secondary'}>
                {STATUS_LABEL[agency.status]}
              </Badge>
            </div>
            <CardDescription>
              {agency.country} · Angemeldet als {user?.email}
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Kandidaten" value={agency.activeNurseCount} to="/agency/candidates" />
          <StatCard label="Laufende Cases" value={agency.openCaseCount} to="/agency/cases" />
          <StatCard label="Verbundene Kliniken" value={agency.connectedHospitalCount} to="/agency/profile" />
          <StatCard label="Offene Anfragen" value={openInquiryCount} to="/agency/inquiries" />
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('checklist.agency.title')}</CardTitle>
            <Link to="/agency/checklist" className="text-sm font-medium text-primary hover:underline">
              {t('nav.checklist')} →
            </Link>
          </CardHeader>
          <CardContent>
            {openCase ? (
              <CaseTimeline status={openCase.status} />
            ) : (
              <p className="text-sm text-muted-foreground">Noch keine laufenden Cases.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dringender Handlungsbedarf</CardTitle>
            <CardDescription>Kandidaten mit abgelaufenen, ablaufenden oder fehlenden Dokumenten.</CardDescription>
          </CardHeader>
          <CardContent>
            <UrgentCandidatesWidget />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
