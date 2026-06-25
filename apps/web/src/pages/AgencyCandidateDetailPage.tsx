import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import {
  addCandidateDocument,
  getCandidate,
  getCandidateStageProgress,
  updateCandidateLanguage,
  updateCandidateRecognition,
  updateCandidateVisa,
  type Candidate,
  type CandidateStageProgress,
  type DocumentType,
  type DocumentWarning,
  type LanguageLevel,
  type RecognitionApplicationStatus,
  type VisaStatus,
} from '@/api/agency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { ErrorAlert } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLocale } from '@/lib/i18n';
import { UploadValidationError, uploadFile } from '@/lib/upload';

// Pflichtdokumente je Stufe — muss synchron mit STAGE_1/2/3_REQUIRED in
// apps/api/src/agency/agency.service.ts gehalten werden (kein Shared-Types-
// Package, siehe CLAUDE.md "Monorepo ohne Shared-Package").
const STAGE_1_REQUIRED: DocumentType[] = [
  'passport',
  'prc_license',
  'degree_certificate',
  'transcript_of_records',
  'nbi_clearance',
  'resume',
  'medical_fitness_certificate',
];
const STAGE_2_REQUIRED: DocumentType[] = [
  'apostille_translations',
  'recognition_application_confirmation',
  'language_certificate',
];
const STAGE_3_REQUIRED: DocumentType[] = [
  'employment_contract',
  'visa_application_confirmation',
  'health_insurance_proof',
  'housing_proof',
];

const RECOGNITION_STATUS_OPTIONS: RecognitionApplicationStatus[] = [
  'NOT_STARTED',
  'APPLICATION_SUBMITTED',
  'CONFIRMATION_RECEIVED',
  'APPROVED',
  'REJECTED',
];

const VISA_STATUS_OPTIONS: VisaStatus[] = [
  'NOT_STARTED',
  'APPLICATION_SUBMITTED',
  'APPOINTMENT_SCHEDULED',
  'APPROVED',
  'REJECTED',
];

function dateInputValue(value: string | null): string {
  return value ? value.slice(0, 10) : '';
}

function warningFor(warnings: DocumentWarning[], type: DocumentType): DocumentWarning | undefined {
  return warnings.find((warning) => warning.type === type);
}

function ExpiryBadge({ warning }: { warning: DocumentWarning | undefined }) {
  const { t } = useLocale();
  if (!warning || warning.status === 'ok') return null;

  if (warning.status === 'expired') {
    return <Badge variant="destructive">{t('documents.status.expired')}</Badge>;
  }

  const days = warning.daysRemaining ?? 0;
  const isUrgent = days < 14;
  const label = t('documents.warning.expires_in_days').replace('{days}', String(days));
  return (
    <Badge
      variant="outline"
      className={
        isUrgent
          ? 'border-transparent bg-destructive text-destructive-foreground'
          : 'border-transparent bg-yellow-100 text-yellow-900'
      }
    >
      {label}
    </Badge>
  );
}

function DocumentRow({
  candidateId,
  type,
  document,
  warning,
  onUploaded,
}: {
  candidateId: string;
  type: DocumentType;
  document: Candidate['documents'][number] | undefined;
  warning: DocumentWarning | undefined;
  onUploaded: (document: Candidate['documents'][number]) => void;
}) {
  const { t } = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [issuedAt, setIssuedAt] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload() {
    if (!file) return;
    setSubmitting(true);
    setError(null);
    try {
      const fileUrl = await uploadFile(file);
      const created = await addCandidateDocument(candidateId, {
        type,
        fileUrl,
        ...(issuedAt && { issuedAt }),
        ...(expiresAt && { expiresAt }),
      });
      onUploaded(created);
      setFile(null);
      setIssuedAt('');
      setExpiresAt('');
    } catch (err) {
      setError(
        err instanceof UploadValidationError
          ? err.message
          : 'Dokument konnte nicht hochgeladen werden.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card px-3 py-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={document ? 'text-foreground' : 'text-muted-foreground'}>
            {document ? '✅' : '⬜'}
          </span>
          <span className="text-sm font-medium text-foreground">{t(`documents.type.${type}`)}</span>
        </div>
        <ExpiryBadge warning={warning} />
      </div>
      {document ? (
        <p className="text-xs text-muted-foreground">
          <a href={document.fileUrl} target="_blank" rel="noreferrer" className="text-primary underline">
            Dokument öffnen
          </a>
          {document.expiresAt ? ` · gültig bis ${dateInputValue(document.expiresAt)}` : ''}
        </p>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <Input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="sm:max-w-[220px]"
          />
          <Input
            type="date"
            aria-label="Ausstellungsdatum"
            value={issuedAt}
            onChange={(event) => setIssuedAt(event.target.value)}
            className="sm:max-w-[150px]"
          />
          <Input
            type="date"
            aria-label="Ablaufdatum"
            value={expiresAt}
            onChange={(event) => setExpiresAt(event.target.value)}
            className="sm:max-w-[150px]"
          />
          <Button type="button" size="sm" loading={submitting} disabled={!file} onClick={() => void handleUpload()}>
            Hochladen
          </Button>
        </div>
      )}
      {error && <ErrorAlert>{error}</ErrorAlert>}
    </div>
  );
}

function StageSection({
  title,
  locked,
  defaultOpen,
  children,
}: {
  title: string;
  locked?: boolean;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(Boolean(defaultOpen) && !locked);
  return (
    <Card>
      <CardHeader
        className="cursor-pointer flex-row items-center justify-between"
        onClick={() => !locked && setOpen((value) => !value)}
      >
        <CardTitle className="flex items-center gap-2 text-base">
          {title}
          {locked && <Badge variant="secondary">🔒</Badge>}
        </CardTitle>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </CardHeader>
      {open && <CardContent className="flex flex-col gap-3">{children}</CardContent>}
    </Card>
  );
}

export function AgencyCandidateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLocale();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [stageProgress, setStageProgress] = useState<CandidateStageProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    if (!id) return;
    const [candidateResult, stageResult] = await Promise.all([
      getCandidate(id),
      getCandidateStageProgress(id),
    ]);
    setCandidate(candidateResult);
    setStageProgress(stageResult);
  }

  useEffect(() => {
    async function load() {
      await reload();
    }

    load()
      .catch(() => setError('Kandidat konnte nicht geladen werden.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function handleDocumentUploaded(document: Candidate['documents'][number]) {
    setCandidate((prev) => (prev ? { ...prev, documents: [...prev.documents, document] } : prev));
    if (id) getCandidateStageProgress(id).then(setStageProgress).catch(() => undefined);
  }

  async function handleRecognitionChange(status: RecognitionApplicationStatus) {
    if (!id) return;
    const updated = await updateCandidateRecognition(id, { status });
    setCandidate(updated);
    getCandidateStageProgress(id).then(setStageProgress).catch(() => undefined);
  }

  async function handleVisaChange(status: VisaStatus) {
    if (!id) return;
    const updated = await updateCandidateVisa(id, { status });
    setCandidate(updated);
    getCandidateStageProgress(id).then(setStageProgress).catch(() => undefined);
  }

  async function handleLanguageChange(languageLevel: LanguageLevel) {
    if (!id) return;
    const updated = await updateCandidateLanguage(id, languageLevel);
    setCandidate(updated);
    getCandidateStageProgress(id).then(setStageProgress).catch(() => undefined);
  }

  if (loading) {
    return (
      <main className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (error || !candidate || !stageProgress) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <ErrorAlert>{error ?? 'Kandidat nicht gefunden.'}</ErrorAlert>
      </main>
    );
  }

  const documentsByType = new Map(candidate.documents.map((document) => [document.type, document]));

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-col gap-6">
        <div>
          <Link to="/agency/checklist" className="text-sm text-muted-foreground hover:underline">
            ← {t('checklist.agency.title')}
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-foreground">
            {candidate.firstName} {candidate.lastName}
          </h1>
          <div className="mt-2 flex items-center gap-2">
            <Progress value={stageProgress.overallPercent} className="h-1.5 max-w-xs" />
            <span className="text-xs text-muted-foreground">{stageProgress.overallPercent}%</span>
          </div>
        </div>

        <StageSection title={t('documents.stage.1.title')} defaultOpen>
          {STAGE_1_REQUIRED.map((type) => (
            <DocumentRow
              key={type}
              candidateId={candidate.id}
              type={type}
              document={documentsByType.get(type)}
              warning={warningFor(stageProgress.stage1.warnings, type)}
              onUploaded={handleDocumentUploaded}
            />
          ))}
        </StageSection>

        <StageSection title={t('documents.stage.2.title')} locked={stageProgress.stage2.locked}>
          {stageProgress.stage2.locked ? (
            <p className="text-sm text-muted-foreground">{t('candidates.stageProgress.locked')}</p>
          ) : (
            <>
              {STAGE_2_REQUIRED.map((type) => (
                <DocumentRow
                  key={type}
                  candidateId={candidate.id}
                  type={type}
                  document={documentsByType.get(type)}
                  warning={undefined}
                  onUploaded={handleDocumentUploaded}
                />
              ))}

              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-foreground">Antrag bei Anerkennungsbehörde</span>
                <Select
                  value={candidate.recognitionApplicationStatus}
                  onValueChange={(value) => void handleRecognitionChange(value as RecognitionApplicationStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RECOGNITION_STATUS_OPTIONS.map((status) => (
                      <SelectItem key={status} value={status}>
                        {t(`candidates.recognition_status.${status}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-foreground">Sprachniveau</span>
                <Select
                  value={candidate.languageLevel ?? ''}
                  onValueChange={(value) => value && void handleLanguageChange(value as LanguageLevel)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A2">{t('candidates.language_level.A2')}</SelectItem>
                    <SelectItem value="B1">{t('candidates.language_level.B1')}</SelectItem>
                    <SelectItem value="B2">{t('candidates.language_level.B2')}</SelectItem>
                    <SelectItem value="C1">{t('candidates.language_level.C1')}</SelectItem>
                  </SelectContent>
                </Select>
                {!stageProgress.languageLevelOk && (
                  <p className="text-xs text-amber-600">{t('candidates.stageProgress.b2Required')}</p>
                )}
              </div>
            </>
          )}
        </StageSection>

        <StageSection
          title={t('documents.stage.3.title')}
          locked={stageProgress.stage3.locked || !stageProgress.languageLevelOk}
        >
          {stageProgress.stage3.locked || !stageProgress.languageLevelOk ? (
            <p className="text-sm text-muted-foreground">
              {stageProgress.stage3.locked
                ? t('candidates.stageProgress.locked')
                : t('candidates.stageProgress.b2Required')}
            </p>
          ) : (
            <>
              {STAGE_3_REQUIRED.map((type) => (
                <DocumentRow
                  key={type}
                  candidateId={candidate.id}
                  type={type}
                  document={documentsByType.get(type)}
                  warning={undefined}
                  onUploaded={handleDocumentUploaded}
                />
              ))}

              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-foreground">Visa-Antrag Botschaft Manila</span>
                <Select
                  value={candidate.visaStatus}
                  onValueChange={(value) => void handleVisaChange(value as VisaStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VISA_STATUS_OPTIONS.map((status) => (
                      <SelectItem key={status} value={status}>
                        {t(`candidates.visa_status.${status}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <p className="text-xs text-muted-foreground">
                Geschätzte verbleibende Dauer: 2–4 Monate (Durchschnittswert, siehe
                05-meta-spec-recruitment-process.md).
              </p>
            </>
          )}
        </StageSection>
      </div>
    </main>
  );
}
