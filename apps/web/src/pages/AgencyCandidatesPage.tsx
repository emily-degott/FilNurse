import { useEffect, useMemo, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  addCandidateDocument,
  createCandidate,
  listCandidates,
  updateCandidate,
  type Candidate,
  type DocumentType,
  type LanguageLevel,
  type RecognitionStatus,
  type AdaptationMeasureRequired,
} from '@/api/agency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { ErrorAlert } from '@/components/ui/alert';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useLocale } from '@/lib/i18n';
import { UploadValidationError, uploadFile } from '@/lib/upload';

const LANGUAGE_LEVEL_OPTIONS: LanguageLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const RECOGNITION_STATUS_OPTIONS: { value: RecognitionStatus; label: string }[] = [
  { value: 'NOT_STARTED', label: 'Nicht begonnen' },
  { value: 'IN_PROGRESS', label: 'In Bearbeitung' },
  { value: 'PARTIAL', label: 'Teilweise anerkannt' },
  { value: 'FULL', label: 'Vollständig anerkannt' },
];

const ADAPTATION_MEASURE_OPTIONS: { value: AdaptationMeasureRequired; label: string }[] = [
  { value: 'UNKNOWN', label: 'Unbekannt' },
  { value: 'NONE', label: 'Keine erforderlich' },
  { value: 'ADAPTATION_COURSE', label: 'Anpassungslehrgang' },
  { value: 'EXAM', label: 'Kenntnisprüfung' },
];

const DOCUMENT_TYPE_OPTIONS: DocumentType[] = [
  'passport',
  'prc_license',
  'degree_certificate',
  'transcript_of_records',
  'nbi_clearance',
  'nursing_board_certificate',
  'medical_fitness_certificate',
  'language_certificate',
  'birth_certificate',
  'resume',
  'professional_license',
  'apostille_translations',
  'recognition_application_confirmation',
  'employment_contract',
  'visa_application_confirmation',
  'health_insurance_proof',
  'housing_proof',
  'other',
];

interface CandidateFormValues {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  phoneNumber: string;
  passportNumber: string;
  passportExpiryDate: string;
  prcLicenseNumber: string;
  prcLicenseExpiryDate: string;
  qualification: string;
  specialization: string;
  yearsExperience: string;
  languageLevel: LanguageLevel | '';
  recognitionStatus: RecognitionStatus | '';
  adaptationMeasureRequired: AdaptationMeasureRequired | '';
  preferredRegion: string;
  availableFrom: string;
}

const EMPTY_CANDIDATE_FORM: CandidateFormValues = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  nationality: '',
  phoneNumber: '',
  passportNumber: '',
  passportExpiryDate: '',
  prcLicenseNumber: '',
  prcLicenseExpiryDate: '',
  qualification: '',
  specialization: '',
  yearsExperience: '',
  languageLevel: '',
  recognitionStatus: '',
  adaptationMeasureRequired: '',
  preferredRegion: '',
  availableFrom: '',
};

function candidateFormToInput(values: CandidateFormValues) {
  return {
    firstName: values.firstName,
    lastName: values.lastName,
    ...(values.dateOfBirth && { dateOfBirth: values.dateOfBirth }),
    ...(values.nationality.trim() && { nationality: values.nationality.trim() }),
    ...(values.phoneNumber.trim() && { phoneNumber: values.phoneNumber.trim() }),
    ...(values.passportNumber.trim() && { passportNumber: values.passportNumber.trim() }),
    ...(values.passportExpiryDate && { passportExpiryDate: values.passportExpiryDate }),
    ...(values.prcLicenseNumber.trim() && { prcLicenseNumber: values.prcLicenseNumber.trim() }),
    ...(values.prcLicenseExpiryDate && { prcLicenseExpiryDate: values.prcLicenseExpiryDate }),
    ...(values.qualification.trim() && { qualification: values.qualification.trim() }),
    ...(values.specialization.trim() && { specialization: values.specialization.trim() }),
    ...(values.yearsExperience && { yearsExperience: Number(values.yearsExperience) }),
    ...(values.languageLevel && { languageLevel: values.languageLevel }),
    ...(values.recognitionStatus && { recognitionStatus: values.recognitionStatus }),
    ...(values.adaptationMeasureRequired && {
      adaptationMeasureRequired: values.adaptationMeasureRequired,
    }),
    ...(values.preferredRegion.trim() && { preferredRegion: values.preferredRegion.trim() }),
    ...(values.availableFrom && { availableFrom: values.availableFrom }),
  };
}

function CandidateFormFields({ form }: { form: ReturnType<typeof useForm<CandidateFormValues>> }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="firstName"
          rules={{ required: 'Vorname ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vorname</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="lastName"
          rules={{ required: 'Nachname ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nachname</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dateOfBirth"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Geburtsdatum (optional)</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="nationality"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Staatsangehörigkeit (optional)</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefonnummer (optional)</FormLabel>
              <FormControl>
                <Input type="tel" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="passportNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reisepassnummer (optional)</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="passportExpiryDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reisepass gültig bis (optional)</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="prcLicenseNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>PRC-Lizenznummer (optional)</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="prcLicenseExpiryDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>PRC-Lizenz gültig bis (optional)</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="qualification"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Qualifikation (optional)</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="specialization"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Spezialisierung (optional)</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="yearsExperience"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Berufserfahrung in Jahren (optional)</FormLabel>
              <FormControl>
                <Input type="number" min={0} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="languageLevel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sprachniveau (optional)</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sprachniveau wählen" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {LANGUAGE_LEVEL_OPTIONS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="recognitionStatus"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Anerkennungsstatus (optional)</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Status wählen" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {RECOGNITION_STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="adaptationMeasureRequired"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Anpassungsmaßnahme (optional)</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Maßnahme wählen" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {ADAPTATION_MEASURE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="preferredRegion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bevorzugte Region (optional)</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="availableFrom"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Verfügbar ab (optional)</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
}

function CreateCandidateDialog({ onCreated }: { onCreated: (candidate: Candidate) => void }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<CandidateFormValues>({ defaultValues: EMPTY_CANDIDATE_FORM });

  async function onSubmit(values: CandidateFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      const candidate = await createCandidate(candidateFormToInput(values));
      onCreated(candidate);
      form.reset(EMPTY_CANDIDATE_FORM);
      setOpen(false);
    } catch {
      setError('Kandidat konnte nicht angelegt werden.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Kandidat</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Kandidat hinzufügen</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <CandidateFormFields form={form} />
            {error && <ErrorAlert>{error}</ErrorAlert>}
            <Button type="submit" loading={submitting} className="w-full">
              {submitting ? 'Anlegen …' : 'Kandidat anlegen'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function dateInputValue(value: string | null): string {
  return value ? value.slice(0, 10) : '';
}

function candidateToFormValues(candidate: Candidate): CandidateFormValues {
  return {
    firstName: candidate.firstName,
    lastName: candidate.lastName,
    dateOfBirth: dateInputValue(candidate.dateOfBirth),
    nationality: candidate.nationality ?? '',
    phoneNumber: candidate.phoneNumber ?? '',
    passportNumber: candidate.passportNumber ?? '',
    passportExpiryDate: dateInputValue(candidate.passportExpiryDate),
    prcLicenseNumber: candidate.prcLicenseNumber ?? '',
    prcLicenseExpiryDate: dateInputValue(candidate.prcLicenseExpiryDate),
    qualification: candidate.qualification ?? '',
    specialization: candidate.specialization ?? '',
    yearsExperience: candidate.yearsExperience?.toString() ?? '',
    languageLevel: candidate.languageLevel ?? '',
    recognitionStatus: candidate.recognitionStatus ?? '',
    adaptationMeasureRequired: candidate.adaptationMeasureRequired ?? '',
    preferredRegion: candidate.preferredRegion ?? '',
    availableFrom: dateInputValue(candidate.availableFrom),
  };
}

interface DocumentFormValues {
  type: DocumentType | '';
  expiresAt: string;
}

function CandidateDetailPanel({
  candidate,
  onClose,
  onUpdated,
}: {
  candidate: Candidate;
  onClose: () => void;
  onUpdated: (candidate: Candidate) => void;
}) {
  const { t } = useLocale();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<CandidateFormValues>({ defaultValues: candidateToFormValues(candidate) });
  const docForm = useForm<DocumentFormValues>({
    defaultValues: { type: '', expiresAt: '' },
  });
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docSubmitting, setDocSubmitting] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);

  useEffect(() => {
    form.reset(candidateToFormValues(candidate));
  }, [candidate, form]);

  async function onSubmit(values: CandidateFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      const updated = await updateCandidate(candidate.id, candidateFormToInput(values));
      onUpdated(updated);
    } catch {
      setError('Änderungen konnten nicht gespeichert werden.');
    } finally {
      setSubmitting(false);
    }
  }

  async function onAddDocument(values: DocumentFormValues) {
    if (!values.type || !docFile) return;
    setDocSubmitting(true);
    setDocError(null);
    try {
      const fileUrl = await uploadFile(docFile);
      const document = await addCandidateDocument(candidate.id, {
        type: values.type,
        fileUrl,
        ...(values.expiresAt && { expiresAt: values.expiresAt }),
      });
      onUpdated({ ...candidate, documents: [...candidate.documents, document] });
      docForm.reset({ type: '', expiresAt: '' });
      setDocFile(null);
    } catch (err) {
      setDocError(
        err instanceof UploadValidationError ? err.message : 'Dokument konnte nicht hinzugefügt werden.',
      );
    } finally {
      setDocSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button
        type="button"
        aria-label="Schließen"
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
      />
      <div className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-background p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {candidate.firstName} {candidate.lastName}
          </h2>
          <button type="button" onClick={onClose} aria-label="Schließen" className="rounded-md p-1 hover:bg-accent">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 flex items-center gap-2">
          <Progress value={candidate.completeness.percent} className="h-1.5 flex-1" />
          <span className="text-xs text-muted-foreground">{candidate.completeness.percent}% vollständig</span>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <CandidateFormFields form={form} />
            {error && <ErrorAlert>{error}</ErrorAlert>}
            <Button type="submit" loading={submitting} className="w-full">
              {submitting ? 'Speichern …' : 'Änderungen speichern'}
            </Button>
          </form>
        </Form>

        <div className="mt-8 border-t border-border pt-6">
          <h3 className="mb-3 font-semibold text-foreground">Dokumente</h3>
          {candidate.documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Dokumente hinterlegt.</p>
          ) : (
            <ul className="mb-4 flex flex-col gap-2">
              {candidate.documents.map((document) => (
                <li
                  key={document.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2 text-sm"
                >
                  <a
                    href={document.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-foreground underline hover:text-primary"
                  >
                    {t(`documents.type.${document.type}`)}
                  </a>
                  <Badge
                    variant={
                      document.status === 'accepted'
                        ? 'default'
                        : document.status === 'rejected'
                          ? 'destructive'
                          : 'secondary'
                    }
                  >
                    {document.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
          <Form {...docForm}>
            <form onSubmit={docForm.handleSubmit(onAddDocument)} className="flex flex-col gap-3">
              <FormField
                control={docForm.control}
                name="type"
                rules={{ required: 'Dokumenttyp ist ein Pflichtfeld.' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dokumenttyp</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Dokumenttyp wählen" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {DOCUMENT_TYPE_OPTIONS.map((type) => (
                          <SelectItem key={type} value={type}>
                            {t(`documents.type.${type}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormItem>
                <FormLabel>Datei</FormLabel>
                <FormControl>
                  <Input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={(event) => setDocFile(event.target.files?.[0] ?? null)}
                  />
                </FormControl>
              </FormItem>
              {docError && <ErrorAlert>{docError}</ErrorAlert>}
              <Button type="submit" loading={docSubmitting} disabled={!docFile} className="w-full sm:w-auto">
                {docSubmitting ? 'Hinzufügen …' : 'Dokument hinzufügen'}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}

type SortKey = 'name' | 'completeness';

export function AgencyCandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState<LanguageLevel | 'all'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

  useEffect(() => {
    listCandidates()
      .then(setCandidates)
      .catch(() => setError('Kandidaten konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredCandidates = useMemo(() => {
    let result = candidates;
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      result = result.filter((candidate) =>
        `${candidate.firstName} ${candidate.lastName} ${candidate.qualification ?? ''}`
          .toLowerCase()
          .includes(term),
      );
    }
    if (languageFilter !== 'all') {
      result = result.filter((candidate) => candidate.languageLevel === languageFilter);
    }
    return [...result].sort((a, b) => {
      if (sortKey === 'completeness') {
        return b.completeness.percent - a.completeness.percent;
      }
      return `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`);
    });
  }, [candidates, search, languageFilter, sortKey]);

  function handleUpdated(updated: Candidate) {
    setCandidates((prev) => prev.map((candidate) => (candidate.id === updated.id ? updated : candidate)));
    setSelectedCandidate(updated);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Kandidaten</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {candidates.length} Kandidaten im CRM.
              </p>
            </div>
            <CreateCandidateDialog onCreated={(candidate) => setCandidates((prev) => [candidate, ...prev])} />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Suche nach Name oder Qualifikation…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="sm:max-w-xs"
            />
            <Select value={languageFilter} onValueChange={(value) => setLanguageFilter(value as LanguageLevel | 'all')}>
              <SelectTrigger className="sm:max-w-[160px]">
                <SelectValue placeholder="Sprachniveau" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Sprachniveaus</SelectItem>
                {LANGUAGE_LEVEL_OPTIONS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortKey} onValueChange={(value) => setSortKey(value as SortKey)}>
              <SelectTrigger className="sm:max-w-[180px]">
                <SelectValue placeholder="Sortierung" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Sortieren nach Name</SelectItem>
                <SelectItem value="completeness">Sortieren nach Vollständigkeit</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && <ErrorAlert>{error}</ErrorAlert>}

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredCandidates.length === 0 ? (
            <p className="text-sm text-muted-foreground">Keine Kandidaten gefunden.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Name</th>
                    <th className="px-3 py-2 font-medium">Qualifikation</th>
                    <th className="px-3 py-2 font-medium">Erfahrung</th>
                    <th className="px-3 py-2 font-medium">Sprache</th>
                    <th className="px-3 py-2 font-medium">Vollständigkeit</th>
                    <th className="px-3 py-2 font-medium">Case-Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((candidate) => (
                    <tr
                      key={candidate.id}
                      onClick={() => setSelectedCandidate(candidate)}
                      className="cursor-pointer border-b border-border hover:bg-accent/50"
                    >
                      <td className="px-3 py-2 font-medium text-foreground">
                        {candidate.firstName} {candidate.lastName}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{candidate.qualification ?? '—'}</td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {candidate.yearsExperience != null ? `${candidate.yearsExperience} Jahre` : '—'}
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{candidate.languageLevel ?? '—'}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Progress value={candidate.completeness.percent} className="h-1.5 w-20" />
                          <span className="text-xs text-muted-foreground">{candidate.completeness.percent}%</span>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        {candidate.caseStatus ? (
                          <Badge variant="secondary">{candidate.caseStatus}</Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedCandidate && (
        <CandidateDetailPanel
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
          onUpdated={handleUpdated}
        />
      )}
    </main>
  );
}
