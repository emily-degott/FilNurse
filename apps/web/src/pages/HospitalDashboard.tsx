import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/auth/auth.store';
import {
  createRequirement,
  getHospitalProfile,
  listRequirements,
  type HospitalProfile,
  type HospitalRequirement,
} from '@/api/hospital';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, ErrorAlert } from '@/components/ui/alert';

const STATUS_LABEL: Record<HospitalRequirement['status'], string> = {
  open: 'Offen',
  closed: 'Geschlossen',
};

interface RequirementFormValues {
  specialty: string;
  startDate: string;
  durationMonths: string;
  desiredQualifications: string;
}

function RequirementForm({ onCreated }: { onCreated: (requirement: HospitalRequirement) => void }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<RequirementFormValues>({
    defaultValues: { specialty: '', startDate: '', durationMonths: '', desiredQualifications: '' },
  });

  async function onSubmit(values: RequirementFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      const requirement = await createRequirement({
        specialty: values.specialty,
        startDate: values.startDate,
        durationMonths: values.durationMonths ? Number(values.durationMonths) : undefined,
        desiredQualifications: values.desiredQualifications || undefined,
      });
      onCreated(requirement);
      form.reset();
    } catch {
      setError('Anforderung konnte nicht angelegt werden.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField
          control={form.control}
          name="specialty"
          rules={{ required: 'Fachrichtung ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fachrichtung</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="startDate"
          rules={{ required: 'Startdatum ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Startdatum</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="durationMonths"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dauer (Monate, optional)</FormLabel>
              <FormControl>
                <Input type="number" min={1} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="desiredQualifications"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gewünschte Qualifikationen (optional)</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {error && <ErrorAlert>{error}</ErrorAlert>}
        <Button type="submit" loading={submitting} className="w-full">
          {submitting ? 'Anlegen …' : 'Anforderung anlegen'}
        </Button>
      </form>
    </Form>
  );
}

function RequirementList({ requirements }: { requirements: HospitalRequirement[] }) {
  if (requirements.length === 0) {
    return <p className="text-sm text-muted-foreground">Noch keine Anforderungen angelegt.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {requirements.map((requirement) => (
        <li key={requirement.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-foreground">{requirement.specialty}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Start: {new Date(requirement.startDate).toLocaleDateString('de-DE')}
                {requirement.durationMonths != null && ` · ${requirement.durationMonths} Monate`}
              </p>
              {requirement.desiredQualifications && (
                <p className="mt-1 text-sm text-muted-foreground">{requirement.desiredQualifications}</p>
              )}
            </div>
            <Badge variant={requirement.status === 'open' ? 'default' : 'secondary'}>
              {STATUS_LABEL[requirement.status]}
            </Badge>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function HospitalDashboard() {
  const user = useAuthStore((state) => state.user);
  const [profile, setProfile] = useState<HospitalProfile | null>(null);
  const [requirements, setRequirements] = useState<HospitalRequirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getHospitalProfile(), listRequirements()])
      .then(([loadedProfile, loadedRequirements]) => {
        setProfile(loadedProfile);
        setRequirements(loadedRequirements);
      })
      .catch(() => setError('Daten konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  const profileComplete = profile?.completeness.isComplete ?? false;

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex flex-col gap-6">
        {error && <ErrorAlert>{error}</ErrorAlert>}
        {!loading && !profileComplete && (
          <Alert variant="destructive">
            <AlertDescription>
              Bitte Klinik-Profil vervollständigen, um Suchanfragen stellen zu können.{' '}
              <Link to="/hospital/profile" className="font-medium underline">
                Zum Klinik-Profil
              </Link>
            </AlertDescription>
          </Alert>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Krankenhaus-Portal</CardTitle>
            <CardDescription>Angemeldet als {user?.email}</CardDescription>
          </CardHeader>
          {profile && (
            <CardContent className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">Profil-Vollständigkeit</span>
                <span className="text-muted-foreground">{profile.completeness.percent}%</span>
              </div>
              <Progress value={profile.completeness.percent} />
              {profile.completeness.missingFields.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  Noch offen: {profile.completeness.missingFields.join(', ')}
                </p>
              )}
            </CardContent>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Neue Anforderung</CardTitle>
            <CardDescription>
              {profileComplete
                ? 'Stelle Bedarf an Pflegekräften ein.'
                : 'Bitte zuerst das Klinik-Profil vollständig ausfüllen.'}
            </CardDescription>
          </CardHeader>
          {profileComplete && (
            <CardContent>
              <RequirementForm onCreated={(requirement) => setRequirements((prev) => [requirement, ...prev])} />
            </CardContent>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Eigene Anforderungen</CardTitle>
            <CardDescription>Noch kein Matching — reine Übersicht.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <RequirementList requirements={requirements} />
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
