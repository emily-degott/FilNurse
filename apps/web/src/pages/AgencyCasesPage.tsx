import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  listCandidates,
  listCases,
  createCase,
  updateCaseStatus,
  listAgencyRelations,
  proposeMatch,
  listMatchesForCase,
  withdrawMatch,
  type AgencyCase,
  type AgencyHospitalRelation,
  type AgencyMatch,
  type Candidate,
  type CaseStatus,
} from '@/api/agency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ErrorAlert } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CaseTimeline } from '@/components/case/CaseTimeline';

// Echte CaseStatus-Werte aus dem Prisma-Schema werden in die vier vom
// Auftrag vorgegebenen Kanban-Spalten gebündelt (Entwurf/Eingereicht/
// Interview/Vermittelt) — siehe schema.prisma enum CaseStatus für die
// vollständige, feinere Werteliste.
const KANBAN_COLUMNS: { key: string; label: string; statuses: CaseStatus[] }[] = [
  { key: 'draft', label: 'Entwurf', statuses: ['draft'] },
  {
    key: 'submitted',
    label: 'Eingereicht',
    statuses: ['submitted', 'in_review', 'changes_requested'],
  },
  { key: 'interview', label: 'Interview', statuses: ['approved', 'visible_to_hospitals', 'matched'] },
  { key: 'placed', label: 'Vermittelt', statuses: ['placed', 'withdrawn', 'rejected'] },
];

const STATUS_DROPDOWN_OPTIONS: { value: CaseStatus; label: string }[] = [
  { value: 'draft', label: 'Entwurf' },
  { value: 'submitted', label: 'Eingereicht' },
  { value: 'in_review', label: 'In Prüfung' },
  { value: 'changes_requested', label: 'Änderungen angefordert' },
  { value: 'approved', label: 'Freigegeben' },
  { value: 'visible_to_hospitals', label: 'Für Kliniken sichtbar' },
  { value: 'matched', label: 'Interview' },
  { value: 'placed', label: 'Vermittelt' },
  { value: 'withdrawn', label: 'Zurückgezogen' },
  { value: 'rejected', label: 'Abgelehnt' },
];

function columnForStatus(status: CaseStatus): string {
  return KANBAN_COLUMNS.find((column) => column.statuses.includes(status))?.key ?? 'draft';
}

const MATCH_STATUS_LABEL: Partial<Record<AgencyMatch['status'], string>> = {
  proposed: 'Vorgeschlagen',
  accepted: 'Angenommen',
  rejected: 'Abgelehnt',
  withdrawn: 'Zurückgezogen',
};

function MatchStatusBadge({ status }: { status: AgencyMatch['status'] }) {
  const variant = status === 'accepted' ? 'default' : status === 'rejected' ? 'destructive' : 'secondary';
  return <Badge variant={variant}>{MATCH_STATUS_LABEL[status] ?? status}</Badge>;
}

function MatchSection({ caseId, relations }: { caseId: string; relations: AgencyHospitalRelation[] }) {
  const [matches, setMatches] = useState<AgencyMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [hospitalProfileId, setHospitalProfileId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listMatchesForCase(caseId)
      .then(setMatches)
      .catch(() => setError('Matches konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, [caseId]);

  const activeRelations = relations.filter((relation) => relation.status === 'active');
  const proposableRelations = activeRelations.filter(
    (relation) => !matches.some((match) => match.hospitalProfileId === relation.hospitalProfileId && match.status === 'proposed'),
  );

  async function handlePropose() {
    if (!hospitalProfileId) return;
    setSubmitting(true);
    setError(null);
    try {
      const match = await proposeMatch(caseId, hospitalProfileId);
      setMatches((prev) => [match, ...prev]);
      setHospitalProfileId('');
    } catch {
      setError('Match konnte nicht vorgeschlagen werden.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWithdraw(matchId: string) {
    setWithdrawingId(matchId);
    try {
      const updated = await withdrawMatch(caseId, matchId);
      setMatches((prev) => prev.map((match) => (match.id === matchId ? updated : match)));
    } catch {
      setError('Match konnte nicht zurückgezogen werden.');
    } finally {
      setWithdrawingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-3">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {error && <p className="text-xs text-destructive">{error}</p>}
      {activeRelations.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Keine aktive Kooperation mit einer Klinik — zuerst eine Klinik-Anfrage annehmen.
        </p>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <Select value={hospitalProfileId} onValueChange={setHospitalProfileId}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Klinik wählen" />
            </SelectTrigger>
            <SelectContent>
              {proposableRelations.map((relation) => (
                <SelectItem key={relation.hospitalProfileId} value={relation.hospitalProfileId}>
                  {relation.hospitalName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            size="sm"
            loading={submitting}
            disabled={!hospitalProfileId}
            onClick={() => void handlePropose()}
          >
            Match vorschlagen
          </Button>
        </div>
      )}

      {matches.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {matches.map((match) => (
            <li
              key={match.id}
              className="flex items-center justify-between gap-2 rounded-md border border-border bg-muted/30 px-2 py-1.5 text-xs"
            >
              <span className="font-medium text-foreground">{match.hospitalName}</span>
              <div className="flex items-center gap-2">
                <MatchStatusBadge status={match.status} />
                {match.status === 'proposed' && (
                  <button
                    type="button"
                    className="text-muted-foreground underline hover:text-foreground disabled:opacity-50"
                    disabled={withdrawingId === match.id}
                    onClick={() => void handleWithdraw(match.id)}
                  >
                    Zurückziehen
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CaseCard({
  agencyCase,
  relations,
  onStatusChange,
}: {
  agencyCase: AgencyCase;
  relations: AgencyHospitalRelation[];
  onStatusChange: (id: string, status: CaseStatus) => void;
}) {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showMatches, setShowMatches] = useState(false);

  async function handleChange(status: CaseStatus) {
    setUpdating(true);
    setError(null);
    try {
      await updateCaseStatus(agencyCase.id, status);
      onStatusChange(agencyCase.id, status);
    } catch {
      setError('Status konnte nicht geändert werden.');
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
      <button
        type="button"
        className="text-left font-medium text-foreground hover:underline"
        onClick={() => setShowTimeline((open) => !open)}
      >
        {agencyCase.candidateName}
      </button>
      <Select value={agencyCase.status} onValueChange={(value) => void handleChange(value as CaseStatus)}>
        <SelectTrigger className="mt-2 h-8 text-xs" disabled={updating}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_DROPDOWN_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      {showTimeline && (
        <div className="mt-3 border-t border-border pt-3">
          <CaseTimeline status={agencyCase.status} compact />
        </div>
      )}
      <button
        type="button"
        className="mt-2 text-xs font-medium text-primary hover:underline"
        onClick={() => setShowMatches((open) => !open)}
      >
        {showMatches ? 'Klinik-Matches ausblenden' : 'Klinik vorschlagen'}
      </button>
      {showMatches && (
        <div className="mt-2 border-t border-border pt-2">
          <MatchSection caseId={agencyCase.id} relations={relations} />
        </div>
      )}
    </div>
  );
}

function CreateCaseForm({
  candidates,
  onCreated,
}: {
  candidates: Candidate[];
  onCreated: (agencyCase: AgencyCase) => void;
}) {
  const [nurseProfileId, setNurseProfileId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const eligibleCandidates = candidates.filter((candidate) => !candidate.caseStatus);

  async function handleCreate() {
    if (!nurseProfileId) return;
    setSubmitting(true);
    setError(null);
    try {
      const agencyCase = await createCase(nurseProfileId);
      onCreated(agencyCase);
      setNurseProfileId('');
    } catch {
      setError('Case konnte nicht angelegt werden.');
    } finally {
      setSubmitting(false);
    }
  }

  if (eligibleCandidates.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Alle Kandidaten haben bereits einen Case — lege zuerst einen neuen Kandidaten an.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <Select value={nurseProfileId} onValueChange={setNurseProfileId}>
          <SelectTrigger>
            <SelectValue placeholder="Kandidat wählen" />
          </SelectTrigger>
          <SelectContent>
            {eligibleCandidates.map((candidate) => (
              <SelectItem key={candidate.id} value={candidate.id}>
                {candidate.firstName} {candidate.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {error && <ErrorAlert className="mt-2">{error}</ErrorAlert>}
      </div>
      <Button onClick={() => void handleCreate()} loading={submitting} disabled={!nurseProfileId}>
        Case anlegen
      </Button>
    </div>
  );
}

export function AgencyCasesPage() {
  const [cases, setCases] = useState<AgencyCase[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [relations, setRelations] = useState<AgencyHospitalRelation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([listCases(), listCandidates(), listAgencyRelations()])
      .then(([loadedCases, loadedCandidates, loadedRelations]) => {
        setCases(loadedCases);
        setCandidates(loadedCandidates);
        setRelations(loadedRelations);
      })
      .catch(() => setError('Cases konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, AgencyCase[]>(KANBAN_COLUMNS.map((column) => [column.key, []]));
    for (const agencyCase of cases) {
      const key = columnForStatus(agencyCase.status);
      map.get(key)?.push(agencyCase);
    }
    return map;
  }, [cases]);

  function handleStatusChange(id: string, status: CaseStatus) {
    setCases((prev) => prev.map((agencyCase) => (agencyCase.id === id ? { ...agencyCase, status } : agencyCase)));
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Neuer Case</CardTitle>
          </CardHeader>
          <CardContent>
            <CreateCaseForm
              candidates={candidates}
              onCreated={(agencyCase) => {
                setCases((prev) => [agencyCase, ...prev]);
                setCandidates((prev) =>
                  prev.map((candidate) =>
                    candidate.id === agencyCase.nurseProfileId
                      ? { ...candidate, caseStatus: agencyCase.status }
                      : candidate,
                  ),
                );
              }}
            />
          </CardContent>
        </Card>

        {error && <ErrorAlert>{error}</ErrorAlert>}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KANBAN_COLUMNS.map((column) => (
              <div key={column.key} className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-muted-foreground">
                  {column.label} · {grouped.get(column.key)?.length ?? 0}
                </h3>
                <div className="flex flex-col gap-3">
                  {(grouped.get(column.key) ?? []).map((agencyCase) => (
                    <CaseCard
                      key={agencyCase.id}
                      agencyCase={agencyCase}
                      relations={relations}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                  {(grouped.get(column.key) ?? []).length === 0 && (
                    <p className="text-xs text-muted-foreground">Keine Cases.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
