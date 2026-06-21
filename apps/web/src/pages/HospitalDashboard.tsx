import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/auth/auth.store';
import {
  createRequirement,
  getHospitalProfile,
  listRequirements,
  updateHospitalProfile,
  type GermanFederalState,
  type HospitalProfile,
  type HospitalRequirement,
} from '@/api/hospital';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ErrorAlert } from '@/components/ui/alert';

const STATUS_LABEL: Record<HospitalRequirement['status'], string> = {
  open: 'Offen',
  closed: 'Geschlossen',
};

const FEDERAL_STATE_OPTIONS: { value: GermanFederalState; label: string }[] = [
  { value: 'BADEN_WUERTTEMBERG', label: 'Baden-Württemberg' },
  { value: 'BAYERN', label: 'Bayern' },
  { value: 'BERLIN', label: 'Berlin' },
  { value: 'BRANDENBURG', label: 'Brandenburg' },
  { value: 'BREMEN', label: 'Bremen' },
  { value: 'HAMBURG', label: 'Hamburg' },
  { value: 'HESSEN', label: 'Hessen' },
  { value: 'MECKLENBURG_VORPOMMERN', label: 'Mecklenburg-Vorpommern' },
  { value: 'NIEDERSACHSEN', label: 'Niedersachsen' },
  { value: 'NORDRHEIN_WESTFALEN', label: 'Nordrhein-Westfalen' },
  { value: 'RHEINLAND_PFALZ', label: 'Rheinland-Pfalz' },
  { value: 'SAARLAND', label: 'Saarland' },
  { value: 'SACHSEN', label: 'Sachsen' },
  { value: 'SACHSEN_ANHALT', label: 'Sachsen-Anhalt' },
  { value: 'SCHLESWIG_HOLSTEIN', label: 'Schleswig-Holstein' },
  { value: 'THUERINGEN', label: 'Thüringen' },
];

interface ProfileFormValues {
  name: string;
  address: string;
  city: string;
  federalState: GermanFederalState | '';
  contactName: string;
  contactPersonRole: string;
  contactPhone: string;
  bedCount: string;
  departmentTypes: string;
  offersLanguageSupport: boolean;
  offersAdaptationProgram: boolean;
  coversRelocationCosts: boolean;
}

function HospitalProfileForm({
  profile,
  onSaved,
}: {
  profile: HospitalProfile | null;
  onSaved: (profile: HospitalProfile) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<ProfileFormValues>({
    defaultValues: {
      name: profile?.name ?? '',
      address: profile?.address ?? '',
      city: profile?.city ?? '',
      federalState: profile?.federalState ?? '',
      contactName: profile?.contactName ?? '',
      contactPersonRole: profile?.contactPersonRole ?? '',
      contactPhone: profile?.contactPhone ?? '',
      bedCount: profile?.bedCount?.toString() ?? '',
      departmentTypes: profile?.departmentTypes.join(', ') ?? '',
      offersLanguageSupport: profile?.offersLanguageSupport ?? false,
      offersAdaptationProgram: profile?.offersAdaptationProgram ?? false,
      coversRelocationCosts: profile?.coversRelocationCosts ?? false,
    },
  });

  async function onSubmit(values: ProfileFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      const updated = await updateHospitalProfile({
        name: values.name,
        ...(values.address.trim() && { address: values.address.trim() }),
        ...(values.city.trim() && { city: values.city.trim() }),
        ...(values.federalState && { federalState: values.federalState }),
        ...(values.contactName.trim() && { contactName: values.contactName.trim() }),
        ...(values.contactPersonRole.trim() && {
          contactPersonRole: values.contactPersonRole.trim(),
        }),
        ...(values.contactPhone.trim() && { contactPhone: values.contactPhone.trim() }),
        ...(values.bedCount && { bedCount: Number(values.bedCount) }),
        ...(values.departmentTypes.trim() && {
          departmentTypes: values.departmentTypes
            .split(',')
            .map((entry) => entry.trim())
            .filter(Boolean),
        }),
        offersLanguageSupport: values.offersLanguageSupport,
        offersAdaptationProgram: values.offersAdaptationProgram,
        coversRelocationCosts: values.coversRelocationCosts,
      });
      onSaved(updated);
    } catch {
      setError('Profil konnte nicht gespeichert werden.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField
          control={form.control}
          name="name"
          rules={{ required: 'Name der Klinik ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name der Klinik</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          rules={{ required: 'Adresse ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Adresse</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="city"
          rules={{ required: 'Stadt ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Stadt</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="federalState"
          rules={{ required: 'Bundesland ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bundesland</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Bundesland wählen" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {FEDERAL_STATE_OPTIONS.map((option) => (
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
          name="contactName"
          rules={{ required: 'Ansprechpartner ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ansprechpartner</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="contactPersonRole"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Funktion des Ansprechpartners (optional)</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="contactPhone"
          rules={{ required: 'Telefonnummer ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefonnummer des Ansprechpartners</FormLabel>
              <FormControl>
                <Input type="tel" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="bedCount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bettenzahl (optional)</FormLabel>
              <FormControl>
                <Input type="number" min={0} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="departmentTypes"
          rules={{ required: 'Mindestens eine Fachabteilung ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fachabteilungen (kommagetrennt)</FormLabel>
              <FormControl>
                <Input placeholder="z. B. ICU, Innere Medizin" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex flex-col gap-3">
          <FormField
            control={form.control}
            name="offersLanguageSupport"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="offersLanguageSupport"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                />
                <Label htmlFor="offersLanguageSupport">Sprachförderung wird angeboten</Label>
              </div>
            )}
          />
          <FormField
            control={form.control}
            name="offersAdaptationProgram"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="offersAdaptationProgram"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                />
                <Label htmlFor="offersAdaptationProgram">Anpassungsprogramm wird angeboten</Label>
              </div>
            )}
          />
          <FormField
            control={form.control}
            name="coversRelocationCosts"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="coversRelocationCosts"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                />
                <Label htmlFor="coversRelocationCosts">Übernahme der Umzugskosten</Label>
              </div>
            )}
          />
        </div>
        {error && <ErrorAlert>{error}</ErrorAlert>}
        <Button type="submit" loading={submitting} className="w-full">
          {submitting ? 'Speichern …' : 'Profil speichern'}
        </Button>
      </form>
    </Form>
  );
}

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

  useEffect(() => {
    Promise.all([getHospitalProfile(), listRequirements()])
      .then(([loadedProfile, loadedRequirements]) => {
        setProfile(loadedProfile);
        setRequirements(loadedRequirements);
      })
      .finally(() => setLoading(false));
  }, []);

  const profileComplete = profile?.completeness.isComplete ?? false;

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex flex-col gap-6">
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

        <Card id="profil">
          <CardHeader>
            <CardTitle>Klinik-Profil</CardTitle>
            <CardDescription>
              Pflichtfelder müssen vollständig sein, bevor du eine Anforderung anlegen kannst.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <HospitalProfileForm profile={profile} onSaved={setProfile} />
            )}
          </CardContent>
        </Card>

        <Card id="anforderungen">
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
