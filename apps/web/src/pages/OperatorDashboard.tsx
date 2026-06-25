import { useEffect, useState } from 'react';
import { Building2, Globe, Hospital, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/auth/auth.store';
import { useViewAsStore } from '@/auth/viewAs.store';
import {
  createAgency,
  getInactiveUsers,
  getReviewQueue,
  listAgencies,
  listHospitals,
  listOperatorCases,
  listOperatorInvoices,
  listOperatorMatches,
  reviewDocument,
  updateAgencyStatus,
  updateOperatorMatchStatus,
  updateUserStatus,
  type AgencyItem,
  type AgencyStatus,
  type CaseStatus,
  type HospitalListItem,
  type InactiveUserItem,
  type InvoiceStatus,
  type MatchStatus,
  type OperatorCaseItem,
  type OperatorInvoiceItem,
  type OperatorMatchItem,
  type ReviewQueueItem,
  type UserStatus,
} from '@/api/operator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ErrorAlert } from '@/components/ui/alert';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const USER_STATUS_LABEL: Record<UserStatus, string> = {
  active: 'Aktiv',
  suspended: 'Gesperrt',
  deleted: 'Gelöscht',
};

const AGENCY_STATUS_LABEL: Record<AgencyStatus, string> = {
  trial: 'Trial',
  active: 'Aktiv',
  suspended: 'Gesperrt',
};

const CASE_STATUS_LABEL: Record<CaseStatus, string> = {
  draft: 'Entwurf',
  submitted: 'Eingereicht',
  in_review: 'In Prüfung',
  changes_requested: 'Änderung angefordert',
  approved: 'Freigegeben',
  visible_to_hospitals: 'Sichtbar für Kliniken',
  matched: 'Gematcht',
  placed: 'Vermittelt',
  withdrawn: 'Zurückgezogen',
  rejected: 'Abgelehnt',
};

const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  draft: 'Entwurf',
  sent: 'Gesendet',
  paid: 'Bezahlt',
  overdue: 'Überfällig',
  cancelled: 'Storniert',
};

const INVOICE_STATUS_VARIANT: Record<InvoiceStatus, 'default' | 'secondary' | 'destructive'> = {
  draft: 'secondary',
  sent: 'default',
  paid: 'default',
  overdue: 'destructive',
  cancelled: 'destructive',
};

interface CreateAgencyFormValues {
  name: string;
  country: string;
  adminEmail: string;
  adminPassword: string;
}

function CreateAgencyDialog({ onCreated }: { onCreated: (agency: AgencyItem) => void }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<CreateAgencyFormValues>({
    defaultValues: { name: '', country: '', adminEmail: '', adminPassword: '' },
  });

  async function onSubmit(values: CreateAgencyFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      const agency = await createAgency(values);
      onCreated(agency);
      form.reset();
      setOpen(false);
    } catch {
      setError('Agentur konnte nicht angelegt werden.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Agentur anlegen</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Agentur anlegen</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              rules={{ required: 'Name ist ein Pflichtfeld.' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name der Agentur</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="country"
              rules={{ required: 'Land ist ein Pflichtfeld.' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Land</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="adminEmail"
              rules={{ required: 'E-Mail ist ein Pflichtfeld.' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-Mail des Agentur-Admins</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="adminPassword"
              rules={{ required: 'Passwort ist ein Pflichtfeld.', minLength: 8 }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Initiales Passwort</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <ErrorAlert>{error}</ErrorAlert>}
            <Button type="submit" loading={submitting} className="w-full">
              {submitting ? 'Anlegen …' : 'Agentur anlegen'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function AgencyList({
  agencies,
  onStatusChange,
}: {
  agencies: AgencyItem[];
  onStatusChange: (agencyId: string, status: AgencyStatus) => void;
}) {
  const [actingId, setActingId] = useState<string | null>(null);

  if (agencies.length === 0) {
    return <p className="text-sm text-muted-foreground">Noch keine Agenturen angelegt.</p>;
  }

  async function handleStatusChange(agencyId: string, status: AgencyStatus) {
    setActingId(agencyId);
    try {
      const updated = await updateAgencyStatus(agencyId, status);
      onStatusChange(agencyId, updated.status);
    } finally {
      setActingId(null);
    }
  }

  return (
    <ul className="flex flex-col gap-3">
      {agencies.map((agency) => (
        <li
          key={agency.id}
          className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
        >
          <div>
            <p className="font-semibold text-foreground">{agency.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{agency.country}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={agency.status === 'active' ? 'default' : 'secondary'}>
              {AGENCY_STATUS_LABEL[agency.status]}
            </Badge>
            {agency.status !== 'suspended' && (
              <Button
                size="sm"
                variant="outline"
                disabled={actingId === agency.id}
                onClick={() => void handleStatusChange(agency.id, 'suspended')}
              >
                Sperren
              </Button>
            )}
            {agency.status !== 'active' && (
              <Button
                size="sm"
                variant="outline"
                disabled={actingId === agency.id}
                onClick={() => void handleStatusChange(agency.id, 'active')}
              >
                Aktivieren
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function HospitalList({ hospitals }: { hospitals: HospitalListItem[] }) {
  if (hospitals.length === 0) {
    return <p className="text-sm text-muted-foreground">Noch keine Kliniken registriert.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {hospitals.map((hospital) => (
        <li key={hospital.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <p className="font-semibold text-foreground">{hospital.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {hospital.city ?? 'Stadt unbekannt'}
            {hospital.federalState && ` · ${hospital.federalState}`}
          </p>
        </li>
      ))}
    </ul>
  );
}

function ViewSwitcherCard({
  agencies,
  hospitals,
}: {
  agencies: AgencyItem[];
  hospitals: HospitalListItem[];
}) {
  const navigate = useNavigate();
  const activatePublic = useViewAsStore((state) => state.activatePublic);
  const activateAs = useViewAsStore((state) => state.activateAs);
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sortedAgencies = [...agencies].sort((a, b) => a.name.localeCompare(b.name));

  function handlePublic() {
    activatePublic();
    navigate('/');
  }

  async function handleAgency(agency: AgencyItem) {
    if (!agency.adminUserId) return;
    setActivatingId(agency.id);
    setError(null);
    try {
      await activateAs(agency.adminUserId, 'agency', agency.name);
      navigate('/agency/dashboard');
    } catch {
      setError('Ansicht konnte nicht gestartet werden.');
    } finally {
      setActivatingId(null);
    }
  }

  async function handleHospital(hospital: HospitalListItem) {
    setActivatingId(hospital.id);
    setError(null);
    try {
      await activateAs(hospital.adminUserId, 'hospital', hospital.name);
      navigate('/hospital/dashboard');
    } catch {
      setError('Ansicht konnte nicht gestartet werden.');
    } finally {
      setActivatingId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ansicht wechseln</CardTitle>
        <CardDescription>Vorschau auf andere Portale, ohne dich abzumelden.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {error && <ErrorAlert>{error}</ErrorAlert>}

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-semibold text-foreground">Öffentliche Website</p>
              <p className="text-sm text-muted-foreground">
                Was sieht ein nicht eingeloggter Besucher?
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={handlePublic}>
            Ansicht starten →
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-foreground">Agentur-Ansichten</p>
          {sortedAgencies.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Agenturen angelegt.</p>
          ) : (
            sortedAgencies.map((agency) => (
              <div
                key={agency.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <p className="font-medium text-foreground">
                    {agency.name}{' '}
                    <span className="text-sm text-muted-foreground">
                      (Agentur · {AGENCY_STATUS_LABEL[agency.status]})
                    </span>
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!agency.adminUserId || activatingId === agency.id}
                  onClick={() => void handleAgency(agency)}
                >
                  Als Agentur ansehen →
                </Button>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-foreground">Klinik-Ansichten</p>
          {hospitals.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Kliniken registriert.</p>
          ) : (
            hospitals.map((hospital) => (
              <div
                key={hospital.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <Hospital className="h-5 w-5 text-muted-foreground" />
                  <p className="font-medium text-foreground">
                    {hospital.name} <span className="text-sm text-muted-foreground">(Klinik)</span>
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={activatingId === hospital.id}
                  onClick={() => void handleHospital(hospital)}
                >
                  Als Klinik ansehen →
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function OperatorCaseList({ cases }: { cases: OperatorCaseItem[] }) {
  if (cases.length === 0) {
    return <p className="text-sm text-muted-foreground">Noch keine Cases im System.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {cases.map((agencyCase) => (
        <li
          key={agencyCase.id}
          className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
        >
          <p className="font-semibold text-foreground">{agencyCase.candidateName}</p>
          <Badge variant={agencyCase.status === 'placed' ? 'default' : 'secondary'}>
            {CASE_STATUS_LABEL[agencyCase.status]}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

function OperatorInvoiceList({ invoices }: { invoices: OperatorInvoiceItem[] }) {
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');
  const filtered =
    statusFilter === 'all' ? invoices : invoices.filter((invoice) => invoice.status === statusFilter);

  return (
    <div className="flex flex-col gap-4">
      <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as InvoiceStatus | 'all')}>
        <SelectTrigger className="w-full sm:w-56">
          <SelectValue placeholder="Status filtern" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Alle Status</SelectItem>
          {(Object.keys(INVOICE_STATUS_LABEL) as InvoiceStatus[]).map((status) => (
            <SelectItem key={status} value={status}>
              {INVOICE_STATUS_LABEL[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">Keine Rechnungen für diesen Filter.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((invoice) => (
            <li
              key={invoice.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div>
                <p className="font-semibold text-foreground">{invoice.number}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {invoice.agencyName}
                  {invoice.hospitalName && ` → ${invoice.hospitalName}`}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {invoice.amountEur} € · Fälligkeit:{' '}
                  {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('de-DE') : '—'}
                </p>
              </div>
              <Badge variant={INVOICE_STATUS_VARIANT[invoice.status]}>
                {INVOICE_STATUS_LABEL[invoice.status]}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const MATCH_STATUS_LABEL: Partial<Record<MatchStatus, string>> = {
  proposed: 'Vorgeschlagen',
  accepted: 'Angenommen',
  rejected: 'Abgelehnt',
  withdrawn: 'Zurückgezogen',
};

const MATCH_STATUS_VARIANT: Partial<Record<MatchStatus, 'default' | 'secondary' | 'destructive'>> = {
  proposed: 'secondary',
  accepted: 'default',
  rejected: 'destructive',
  withdrawn: 'destructive',
};

function OperatorMatchList({
  matches,
  onChanged,
}: {
  matches: OperatorMatchItem[];
  onChanged: (match: OperatorMatchItem) => void;
}) {
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusChange(matchId: string, status: 'accepted' | 'rejected') {
    setActingId(matchId);
    setError(null);
    try {
      const updated = await updateOperatorMatchStatus(matchId, status);
      onChanged(updated);
    } catch {
      setError('Match-Status konnte nicht geändert werden.');
    } finally {
      setActingId(null);
    }
  }

  if (matches.length === 0) {
    return <p className="text-sm text-muted-foreground">Noch keine Matches im System.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <ErrorAlert>{error}</ErrorAlert>}
      <ul className="flex flex-col gap-3">
        {matches.map((match) => (
          <li
            key={match.id}
            className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold text-foreground">{match.candidateName}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {match.agencyName ?? 'Unbekannte Agentur'} → {match.hospitalName}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {match.status === 'proposed' ? (
                <Select
                  value={match.status}
                  onValueChange={(value) => void handleStatusChange(match.id, value as 'accepted' | 'rejected')}
                >
                  <SelectTrigger className="h-8 w-40 text-xs" disabled={actingId === match.id}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="proposed">Vorgeschlagen</SelectItem>
                    <SelectItem value="accepted">Angenommen</SelectItem>
                    <SelectItem value="rejected">Abgelehnt</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Badge variant={MATCH_STATUS_VARIANT[match.status] ?? 'secondary'}>
                  {MATCH_STATUS_LABEL[match.status] ?? match.status}
                </Badge>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReviewQueueList({
  items,
  onChanged,
}: {
  items: ReviewQueueItem[];
  onChanged: () => void;
}) {
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleReview(documentId: string, status: 'accepted' | 'rejected') {
    setActingId(documentId);
    setError(null);
    try {
      const rejectionReason =
        status === 'rejected'
          ? window.prompt('Begründung für die Ablehnung (optional):') ?? undefined
          : undefined;
      await reviewDocument(documentId, status, rejectionReason);
      onChanged();
    } catch {
      setError('Dokument konnte nicht aktualisiert werden.');
    } finally {
      setActingId(null);
    }
  }

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">Keine offenen Dokumente zur Prüfung.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <ErrorAlert>{error}</ErrorAlert>}
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li
            key={item.documentId}
            className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <div>
              <p className="font-semibold text-foreground">{item.nurseFullName}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {item.documentType} · eingereicht am{' '}
                {new Date(item.submittedAt).toLocaleDateString('de-DE')}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={actingId === item.documentId}
                onClick={() => handleReview(item.documentId, 'accepted')}
              >
                Annehmen
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={actingId === item.documentId}
                onClick={() => handleReview(item.documentId, 'rejected')}
              >
                Ablehnen
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function UserList({ users, onChanged }: { users: InactiveUserItem[]; onChanged: () => void }) {
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusChange(userId: string, status: UserStatus) {
    setActingId(userId);
    setError(null);
    try {
      await updateUserStatus(userId, status);
      onChanged();
    } catch {
      setError('Status konnte nicht geändert werden.');
    } finally {
      setActingId(null);
    }
  }

  if (users.length === 0) {
    return <p className="text-sm text-muted-foreground">Keine Nutzer gefunden.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <ErrorAlert>{error}</ErrorAlert>}
      {users.map((u) => (
        <div
          key={u.id}
          className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
        >
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">{u.email}</span>
            <span className="text-xs text-muted-foreground">
              {u.role} · zuletzt aktiv:{' '}
              {u.lastActiveAt ? new Date(u.lastActiveAt).toLocaleString('de-DE') : 'nie'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={u.status === 'active' ? 'default' : 'secondary'}>
              {USER_STATUS_LABEL[u.status]}
            </Badge>
            {u.status === 'active' && (
              <Button
                size="sm"
                variant="outline"
                disabled={actingId === u.id}
                onClick={() => void handleStatusChange(u.id, 'suspended')}
              >
                Sperren
              </Button>
            )}
            {u.status === 'suspended' && (
              <Button
                size="sm"
                variant="outline"
                disabled={actingId === u.id}
                onClick={() => void handleStatusChange(u.id, 'active')}
              >
                Entsperren
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function OperatorDashboard() {
  const user = useAuthStore((state) => state.user);
  const [agencies, setAgencies] = useState<AgencyItem[]>([]);
  const [hospitals, setHospitals] = useState<HospitalListItem[]>([]);
  const [cases, setCases] = useState<OperatorCaseItem[]>([]);
  const [invoices, setInvoices] = useState<OperatorInvoiceItem[]>([]);
  const [matches, setMatches] = useState<OperatorMatchItem[]>([]);
  const [users, setUsers] = useState<InactiveUserItem[]>([]);
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function reloadUsers() {
    getInactiveUsers(0)
      .then(setUsers)
      .catch(() => setError('Nutzerliste konnte nicht geladen werden.'));
  }

  function reloadReviewQueue() {
    getReviewQueue()
      .then(setReviewQueue)
      .catch(() => setError('Review-Queue konnte nicht geladen werden.'));
  }

  useEffect(() => {
    Promise.all([
      listAgencies(),
      listHospitals(),
      listOperatorCases(),
      listOperatorInvoices(),
      listOperatorMatches(),
      getInactiveUsers(0),
      getReviewQueue(),
    ])
      .then(
        ([
          loadedAgencies,
          loadedHospitals,
          loadedCases,
          loadedInvoices,
          loadedMatches,
          loadedUsers,
          loadedReviewQueue,
        ]) => {
          setAgencies(loadedAgencies);
          setHospitals(loadedHospitals);
          setCases(loadedCases);
          setInvoices(loadedInvoices);
          setMatches(loadedMatches);
          setUsers(loadedUsers);
          setReviewQueue(loadedReviewQueue);
        },
      )
      .catch(() => setError('Daten konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Operator-Portal</CardTitle>
            <CardDescription>Angemeldet als {user?.email}</CardDescription>
          </CardHeader>
        </Card>

        {error && <ErrorAlert>{error}</ErrorAlert>}

        <ViewSwitcherCard agencies={agencies} hospitals={hospitals} />

        <Tabs defaultValue="agenturen">
          <TabsList>
            <TabsTrigger value="agenturen" id="agenturen">
              Agenturen
            </TabsTrigger>
            <TabsTrigger value="kliniken" id="kliniken">
              Kliniken
            </TabsTrigger>
            <TabsTrigger value="nutzer" id="nutzer">
              Nutzer
            </TabsTrigger>
            <TabsTrigger value="pruefung" id="pruefung">
              Prüfung
            </TabsTrigger>
            <TabsTrigger value="cases" id="cases">
              Cases
            </TabsTrigger>
            <TabsTrigger value="rechnungen" id="rechnungen">
              Rechnungen
            </TabsTrigger>
            <TabsTrigger value="matches" id="matches">
              Matches
            </TabsTrigger>
          </TabsList>

          <TabsContent value="agenturen">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Agenturen</CardTitle>
                    <CardDescription>
                      DMW-lizenzierte Vermittlungsagenturen mit Zugang zu FilNurse.
                    </CardDescription>
                  </div>
                  <CreateAgencyDialog
                    onCreated={(agency) => setAgencies((prev) => [agency, ...prev])}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <AgencyList
                  agencies={agencies}
                  onStatusChange={(agencyId, status) =>
                    setAgencies((prev) =>
                      prev.map((agency) => (agency.id === agencyId ? { ...agency, status } : agency)),
                    )
                  }
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="kliniken">
            <Card>
              <CardHeader>
                <CardTitle>Kliniken</CardTitle>
                <CardDescription>Alle registrierten Klinik-Profile, agentur-übergreifend.</CardDescription>
              </CardHeader>
              <CardContent>
                <HospitalList hospitals={hospitals} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="nutzer">
            <Card>
              <CardHeader>
                <CardTitle>Nutzer</CardTitle>
                <CardDescription>Account-Hygiene: Status verwalten, inaktive Konten sperren.</CardDescription>
              </CardHeader>
              <CardContent>
                <UserList users={users} onChanged={reloadUsers} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pruefung">
            <Card>
              <CardHeader>
                <CardTitle>Prüfung</CardTitle>
                <CardDescription>
                  Eingereichte Dokumente, die vor Sichtbarkeit für Kliniken geprüft werden müssen.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ReviewQueueList items={reviewQueue} onChanged={reloadReviewQueue} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cases">
            <Card>
              <CardHeader>
                <CardTitle>Cases</CardTitle>
                <CardDescription>Alle Vermittlungsfälle, agentur-übergreifend.</CardDescription>
              </CardHeader>
              <CardContent>
                <OperatorCaseList cases={cases} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rechnungen">
            <Card>
              <CardHeader>
                <CardTitle>Rechnungen</CardTitle>
                <CardDescription>Alle Rechnungen, agentur-übergreifend.</CardDescription>
              </CardHeader>
              <CardContent>
                <OperatorInvoiceList invoices={invoices} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="matches">
            <Card>
              <CardHeader>
                <CardTitle>Matches</CardTitle>
                <CardDescription>
                  Alle von Agenturen vorgeschlagenen Klinik-Matches, agentur-übergreifend.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <OperatorMatchList
                  matches={matches}
                  onChanged={(updated) =>
                    setMatches((prev) => prev.map((match) => (match.id === updated.id ? updated : match)))
                  }
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
