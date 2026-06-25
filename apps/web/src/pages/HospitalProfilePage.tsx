import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import {
  getHospitalProfile,
  updateHospitalProfile,
  type ClinicType,
  type GermanFederalState,
  type HospitalProfile,
} from '@/api/hospital';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ErrorAlert } from '@/components/ui/alert';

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

const CLINIC_TYPE_OPTIONS: { value: ClinicType; label: string }[] = [
  { value: 'ALLGEMEINKRANKENHAUS', label: 'Allgemeinkrankenhaus' },
  { value: 'UNIVERSITAETSKLINIK', label: 'Universitätsklinik' },
  { value: 'FACHKLINIK', label: 'Fachklinik' },
  { value: 'REHABILITATIONSKLINIK', label: 'Rehabilitationsklinik' },
  { value: 'PFLEGEHEIM', label: 'Pflegeheim' },
  { value: 'AMBULANTE_EINRICHTUNG', label: 'Ambulante Einrichtung' },
];

const DEPARTMENT_OPTIONS = [
  'Innere Medizin',
  'Chirurgie',
  'Intensivstation',
  'Notaufnahme',
  'Pädiatrie',
  'Psychiatrie',
  'Gynäkologie',
  'Orthopädie',
  'Onkologie',
  'Neurologie',
  'Geriatrie',
  'OP',
  'Sonstige',
];

interface ProfileFormValues {
  name: string;
  clinicType: ClinicType | '';
  bedCount: string;
  federalState: GermanFederalState | '';
  city: string;
  address: string;
  contactName: string;
  contactPersonRole: string;
  contactPhone: string;
  departmentTypes: string[];
  offersLanguageSupport: boolean;
  offersAdaptationProgram: boolean;
  coversRelocationCosts: boolean;
}

function toFormValues(profile: HospitalProfile | null): ProfileFormValues {
  return {
    name: profile?.name ?? '',
    clinicType: profile?.clinicType ?? '',
    bedCount: profile?.bedCount?.toString() ?? '',
    federalState: profile?.federalState ?? '',
    city: profile?.city ?? '',
    address: profile?.address ?? '',
    contactName: profile?.contactName ?? '',
    contactPersonRole: profile?.contactPersonRole ?? '',
    contactPhone: profile?.contactPhone ?? '',
    departmentTypes: profile?.departmentTypes ?? [],
    offersLanguageSupport: profile?.offersLanguageSupport ?? false,
    offersAdaptationProgram: profile?.offersAdaptationProgram ?? false,
    coversRelocationCosts: profile?.coversRelocationCosts ?? false,
  };
}

export function HospitalProfilePage() {
  const [profile, setProfile] = useState<HospitalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<ProfileFormValues>({ defaultValues: toFormValues(null) });

  useEffect(() => {
    getHospitalProfile()
      .then((loaded) => {
        setProfile(loaded);
        form.reset(toFormValues(loaded));
      })
      .catch(() => setError('Profil konnte nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, [form]);

  const departmentTypes = useWatch({ control: form.control, name: 'departmentTypes' });

  async function onSubmit(values: ProfileFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      const updated = await updateHospitalProfile({
        name: values.name,
        ...(values.clinicType && { clinicType: values.clinicType }),
        ...(values.address.trim() && { address: values.address.trim() }),
        ...(values.city.trim() && { city: values.city.trim() }),
        ...(values.federalState && { federalState: values.federalState }),
        ...(values.contactName.trim() && { contactName: values.contactName.trim() }),
        ...(values.contactPersonRole.trim() && {
          contactPersonRole: values.contactPersonRole.trim(),
        }),
        ...(values.contactPhone.trim() && { contactPhone: values.contactPhone.trim() }),
        ...(values.bedCount && { bedCount: Number(values.bedCount) }),
        departmentTypes: values.departmentTypes,
        offersLanguageSupport: values.offersLanguageSupport,
        offersAdaptationProgram: values.offersAdaptationProgram,
        coversRelocationCosts: values.coversRelocationCosts,
      });
      setProfile(updated);
      form.reset(toFormValues(updated));
      toast.success('Profil gespeichert');
    } catch {
      setError('Profil konnte nicht gespeichert werden.');
      toast.error('Profil konnte nicht gespeichert werden.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="sticky top-14 z-20 border-b border-border bg-card/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl flex-col gap-2 px-4 py-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">Vollständigkeit</span>
                  <span className="text-muted-foreground">
                    {profile?.completeness.percent ?? 0}%
                  </span>
                </div>
                <Progress value={profile?.completeness.percent ?? 0} className="mt-1" />
              </div>
              <Button type="submit" loading={submitting}>
                {submitting ? 'Speichern …' : 'Speichern'}
              </Button>
            </div>
          </div>
        </div>

        <main className="mx-auto max-w-3xl px-4 py-8">
          <h1 className="text-2xl font-semibold text-foreground">Klinik-Profil</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pflichtfelder müssen vollständig sein, bevor Sie Suchanfragen an Agenturen stellen
            können.
          </p>
          {error && (
            <div className="mt-4">
              <ErrorAlert>{error}</ErrorAlert>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-8">
            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">① Klinik-Stammdaten</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  rules={{ required: 'Name der Klinik ist ein Pflichtfeld.' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name der Klinik *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="clinicType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Klinik-Typ</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Klinik-Typ wählen" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CLINIC_TYPE_OPTIONS.map((option) => (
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
                  name="bedCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Anzahl Betten</FormLabel>
                      <FormControl>
                        <Input type="number" min={0} {...field} />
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
                      <FormLabel>Bundesland *</FormLabel>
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
                  name="city"
                  rules={{ required: 'Stadt ist ein Pflichtfeld.' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stadt *</FormLabel>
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
                      <FormLabel>Adresse *</FormLabel>
                      <FormControl>
                        <Input placeholder="Straße und Hausnummer" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </section>

            <Separator />

            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">② Ansprechpartner</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="contactName"
                  rules={{ required: 'Name des Ansprechpartners ist ein Pflichtfeld.' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name des Ansprechpartners *</FormLabel>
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
                      <FormLabel>Funktion/Rolle</FormLabel>
                      <FormControl>
                        <Input placeholder="z. B. Pflegedirektorin" {...field} />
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
                      <FormLabel>Telefonnummer *</FormLabel>
                      <FormControl>
                        <Input type="tel" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </section>

            <Separator />

            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">③ Fachabteilungen *</h2>
              <p className="text-sm text-muted-foreground">
                Für welche Abteilungen suchen Sie Pflegepersonal?
              </p>
              <FormField
                control={form.control}
                name="departmentTypes"
                rules={{
                  validate: (value) =>
                    value.length > 0 || 'Mindestens eine Fachabteilung muss ausgewählt werden.',
                }}
                render={() => (
                  <FormItem>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {DEPARTMENT_OPTIONS.map((option) => (
                        <div key={option} className="flex items-center gap-2">
                          <Checkbox
                            id={`department-${option}`}
                            checked={departmentTypes.includes(option)}
                            onCheckedChange={(checked) => {
                              const next =
                                checked === true
                                  ? [...departmentTypes, option]
                                  : departmentTypes.filter((value) => value !== option);
                              form.setValue('departmentTypes', next, { shouldValidate: true });
                            }}
                          />
                          <Label htmlFor={`department-${option}`}>{option}</Label>
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            <Separator />

            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">④ Konditionen für Pflegepersonal</h2>
              <p className="text-sm text-muted-foreground">
                Diese Angaben helfen Agenturen, die Passgenauigkeit einzuschätzen.
              </p>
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
                      <Label htmlFor="offersLanguageSupport">
                        Wir unterstützen bei Sprachkursen
                      </Label>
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
                      <Label htmlFor="offersAdaptationProgram">
                        Wir bieten Anpassungsmaßnahmen an
                      </Label>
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
                      <Label htmlFor="coversRelocationCosts">Wir übernehmen Umzugskosten</Label>
                    </div>
                  )}
                />
              </div>
            </section>
          </div>
        </main>
      </form>
    </Form>
  );
}
