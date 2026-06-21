import { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  getNurseCaseStatus,
  getNurseProfile,
  updateNurseProfile,
  uploadNurseDocument,
  type CaseStatusResponse,
  type DocumentType,
  type NurseDocument,
  type UpdateNurseProfileInput,
} from '@/api/nurse';
import { EMPTY_FORM_STATE, type OnboardingFormState } from './types';
import { PersonalDataStep } from './steps/PersonalDataStep';
import { IdentityStep } from './steps/IdentityStep';
import { QualificationStep } from './steps/QualificationStep';
import { DocumentsStep } from './steps/DocumentsStep';
import { DoneStep } from './steps/DoneStep';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type Step = 1 | 2 | 3 | 4 | 5;

const STEP_LABELS = ['Profil', 'Ausweis & Lizenz', 'Qualifikation', 'Dokumente', 'Fertig'];

function OnboardingStepper({ current }: { current: Step }) {
  return (
    <ol className="mb-6 flex items-center justify-between">
      {STEP_LABELS.map((label, index) => {
        const stepNumber = (index + 1) as Step;
        const isActive = stepNumber === current;
        const isDone = stepNumber < current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
            <div
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium',
                isActive && 'bg-primary text-primary-foreground',
                isDone && 'bg-primary/20 text-primary',
                !isActive && !isDone && 'bg-secondary text-muted-foreground',
              )}
            >
              {stepNumber}
            </div>
            <span className={cn('hidden text-sm sm:inline', isActive ? 'text-foreground' : 'text-muted-foreground')}>
              {label}
            </span>
            {stepNumber < STEP_LABELS.length && <div className="h-px flex-1 bg-border" />}
          </li>
        );
      })}
    </ol>
  );
}

function readErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    return data?.message ?? fallback;
  }
  return fallback;
}

function buildProfilePayload(form: OnboardingFormState): UpdateNurseProfileInput {
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    ...(form.dateOfBirth && { dateOfBirth: form.dateOfBirth }),
    ...(form.nationality.trim() && { nationality: form.nationality.trim() }),
    ...(form.phoneNumber.trim() && { phoneNumber: form.phoneNumber.trim() }),
    ...(form.passportNumber.trim() && { passportNumber: form.passportNumber.trim() }),
    ...(form.passportExpiryDate && { passportExpiryDate: form.passportExpiryDate }),
    ...(form.prcLicenseNumber.trim() && { prcLicenseNumber: form.prcLicenseNumber.trim() }),
    ...(form.prcLicenseExpiryDate && { prcLicenseExpiryDate: form.prcLicenseExpiryDate }),
    ...(form.qualification.trim() && { qualification: form.qualification.trim() }),
    ...(form.specialization.trim() && { specialization: form.specialization.trim() }),
    ...(form.yearsExperience && { yearsExperience: Number(form.yearsExperience) }),
    ...(form.languageLevel && {
      languageLevel: form.languageLevel as UpdateNurseProfileInput['languageLevel'],
    }),
    ...(form.languageCertificateType && {
      languageCertificateType:
        form.languageCertificateType as UpdateNurseProfileInput['languageCertificateType'],
    }),
    ...(form.recognitionStatus && {
      recognitionStatus: form.recognitionStatus as UpdateNurseProfileInput['recognitionStatus'],
    }),
    ...(form.adaptationMeasureRequired && {
      adaptationMeasureRequired:
        form.adaptationMeasureRequired as UpdateNurseProfileInput['adaptationMeasureRequired'],
    }),
    ...(form.preferredRegion.trim() && { preferredRegion: form.preferredRegion.trim() }),
    ...(form.availableFrom && { availableFrom: form.availableFrom }),
  };
}

export function NurseOnboardingWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<OnboardingFormState>(EMPTY_FORM_STATE);
  const [documents, setDocuments] = useState<NurseDocument[]>([]);
  const [caseStatus, setCaseStatus] = useState<CaseStatusResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    getNurseProfile()
      .then((profile) => {
        setForm({
          firstName: profile.firstName,
          lastName: profile.lastName,
          dateOfBirth: profile.dateOfBirth?.slice(0, 10) ?? '',
          nationality: profile.nationality ?? '',
          phoneNumber: profile.phoneNumber ?? '',
          passportNumber: profile.passportNumber ?? '',
          passportExpiryDate: profile.passportExpiryDate?.slice(0, 10) ?? '',
          prcLicenseNumber: profile.prcLicenseNumber ?? '',
          prcLicenseExpiryDate: profile.prcLicenseExpiryDate?.slice(0, 10) ?? '',
          qualification: profile.qualification ?? '',
          specialization: profile.specialization ?? '',
          yearsExperience: profile.yearsExperience?.toString() ?? '',
          languageLevel: profile.languageLevel ?? '',
          languageCertificateType: profile.languageCertificateType ?? '',
          recognitionStatus:
            profile.recognitionStatus === 'NOT_STARTED' ? '' : profile.recognitionStatus,
          adaptationMeasureRequired:
            profile.adaptationMeasureRequired === 'UNKNOWN'
              ? ''
              : profile.adaptationMeasureRequired,
          preferredRegion: profile.preferredRegion ?? '',
          availableFrom: profile.availableFrom?.slice(0, 10) ?? '',
        });
      })
      .catch(() => {
        // Kein Profil vorhanden — Wizard startet mit leerem Formular.
      })
      .finally(() => setLoadingProfile(false));
  }, []);

  function updateForm(patch: Partial<OnboardingFormState>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  async function handlePersonalNext() {
    setSubmitting(true);
    setApiError(null);
    try {
      await updateNurseProfile(buildProfilePayload(form));
      setStep(2);
    } catch (err) {
      setApiError(readErrorMessage(err, 'Speichern fehlgeschlagen.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleIdentityNext() {
    setSubmitting(true);
    setApiError(null);
    try {
      await updateNurseProfile(buildProfilePayload(form));
      setStep(3);
    } catch (err) {
      setApiError(readErrorMessage(err, 'Speichern fehlgeschlagen.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQualificationNext() {
    setSubmitting(true);
    setApiError(null);
    try {
      await updateNurseProfile(buildProfilePayload(form));
      setStep(4);
    } catch (err) {
      setApiError(readErrorMessage(err, 'Speichern fehlgeschlagen.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUploadDocument(
    type: DocumentType,
    fileUrl: string,
    expiresAt: string,
  ) {
    setSubmitting(true);
    setApiError(null);
    try {
      const document = await uploadNurseDocument({
        type,
        fileUrl,
        ...(expiresAt && { expiresAt }),
      });
      setDocuments((prev) => [...prev, document]);
    } catch (err) {
      setApiError(readErrorMessage(err, 'Dokument-Upload fehlgeschlagen.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDocumentsNext() {
    setSubmitting(true);
    setApiError(null);
    try {
      const status = await getNurseCaseStatus();
      setCaseStatus(status);
      setStep(5);
    } catch (err) {
      setApiError(readErrorMessage(err, 'Status konnte nicht geladen werden.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="mb-6 text-center text-2xl font-semibold tracking-tight text-foreground">
        FilNurse Onboarding
      </h1>
      <OnboardingStepper current={step} />
      <Card>
        <CardContent className="pt-6">
          {loadingProfile ? (
            <div className="flex flex-col items-center gap-2 py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Profil wird geladen …</span>
            </div>
          ) : (
            <>
              {step === 1 && (
                <PersonalDataStep
                  form={form}
                  onChange={updateForm}
                  onNext={handlePersonalNext}
                  apiError={apiError}
                  submitting={submitting}
                />
              )}
              {step === 2 && (
                <IdentityStep
                  form={form}
                  onChange={updateForm}
                  onNext={handleIdentityNext}
                  onBack={() => setStep(1)}
                  apiError={apiError}
                  submitting={submitting}
                />
              )}
              {step === 3 && (
                <QualificationStep
                  form={form}
                  onChange={updateForm}
                  onNext={handleQualificationNext}
                  onBack={() => setStep(2)}
                  apiError={apiError}
                  submitting={submitting}
                />
              )}
              {step === 4 && (
                <DocumentsStep
                  documents={documents}
                  onUpload={handleUploadDocument}
                  onNext={handleDocumentsNext}
                  onBack={() => setStep(3)}
                  apiError={apiError}
                  submitting={submitting}
                />
              )}
              {step === 5 && (
                <DoneStep
                  caseStatus={caseStatus}
                  onGoToDashboard={() => navigate('/nurse/dashboard', { replace: true })}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
