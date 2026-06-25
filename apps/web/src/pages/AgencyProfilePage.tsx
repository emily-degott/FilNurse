import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { getAgencyProfile, updateAgencyProfile, type AgencyProfile } from '@/api/agency';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, ErrorAlert } from '@/components/ui/alert';

const SPECIALIZATION_OPTIONS = [
  'Intensivpflege',
  'Allgemeinpflege',
  'Altenpflege',
  'Pädiatrie',
  'OP-Pflege',
  'Psychiatrie',
  'Rehabilitation',
  'Onkologie',
  'Sonstige',
];

const DESCRIPTION_MAX_LENGTH = 500;

interface ProfileFormValues {
  foundedYear: string;
  teamSize: string;
  website: string;
  description: string;
  dmwLicenseNumber: string;
  dmwLicenseExpiry: string;
  address: string;
  city: string;
  specializations: string[];
}

function dateInputValue(value: string | null): string {
  return value ? value.slice(0, 10) : '';
}

function toFormValues(profile: AgencyProfile): ProfileFormValues {
  return {
    foundedYear: profile.foundedYear?.toString() ?? '',
    teamSize: profile.teamSize?.toString() ?? '',
    website: profile.website ?? '',
    description: profile.description ?? '',
    dmwLicenseNumber: profile.dmwLicenseNumber ?? '',
    dmwLicenseExpiry: dateInputValue(profile.dmwLicenseExpiry),
    address: profile.address ?? '',
    city: profile.city ?? '',
    specializations: profile.specializations,
  };
}

export function AgencyProfilePage() {
  const [profile, setProfile] = useState<AgencyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<ProfileFormValues>({
    defaultValues: {
      foundedYear: '',
      teamSize: '',
      website: '',
      description: '',
      dmwLicenseNumber: '',
      dmwLicenseExpiry: '',
      address: '',
      city: '',
      specializations: [],
    },
  });

  useEffect(() => {
    getAgencyProfile()
      .then((loaded) => {
        setProfile(loaded);
        form.reset(toFormValues(loaded));
      })
      .catch(() => setLoadError('Profil konnte nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, [form]);

  const description = useWatch({ control: form.control, name: 'description' });
  const specializations = useWatch({ control: form.control, name: 'specializations' });

  async function onSubmit(values: ProfileFormValues) {
    setSubmitting(true);
    try {
      const updated = await updateAgencyProfile({
        ...(values.foundedYear && { foundedYear: Number(values.foundedYear) }),
        ...(values.teamSize && { teamSize: Number(values.teamSize) }),
        ...(values.website.trim() && { website: values.website.trim() }),
        ...(values.description.trim() && { description: values.description.trim() }),
        dmwLicenseNumber: values.dmwLicenseNumber.trim(),
        dmwLicenseExpiry: values.dmwLicenseExpiry,
        address: values.address.trim(),
        city: values.city.trim(),
        specializations: values.specializations,
      });
      setProfile(updated);
      form.reset(toFormValues(updated));
      toast.success('Profil gespeichert');
    } catch {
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

  if (loadError || !profile) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <ErrorAlert>{loadError ?? 'Profil konnte nicht geladen werden.'}</ErrorAlert>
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
                  <span className="text-muted-foreground">{profile.completeness.percent}%</span>
                </div>
                <Progress value={profile.completeness.percent} className="mt-1" />
              </div>
              <Button type="submit" loading={submitting}>
                {submitting ? 'Speichern …' : 'Speichern'}
              </Button>
            </div>
          </div>
        </div>

        <main className="mx-auto max-w-3xl px-4 py-8">
          <h1 className="text-2xl font-semibold text-foreground">Agentur-Profil</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Diese Angaben sind für Kliniken im Agentur-Verzeichnis sichtbar (ohne Kandidatendaten,
            RA 8042-konform).
          </p>

          <div className="mt-8 flex flex-col gap-8">
            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">① Agentur-Grunddaten</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label>Name der Agentur *</Label>
                  <Input value={profile.name} readOnly disabled className="mt-1.5" />
                </div>
                <div>
                  <Label>Land *</Label>
                  <Input value={profile.country} readOnly disabled className="mt-1.5" />
                </div>
                <FormField
                  control={form.control}
                  name="foundedYear"
                  rules={{ min: { value: 1900, message: 'Bitte ein gültiges Jahr eingeben.' } }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gründungsjahr</FormLabel>
                      <FormControl>
                        <Input type="number" min={1900} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="teamSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teamgröße — Anzahl Mitarbeitende</FormLabel>
                      <FormControl>
                        <Input type="number" min={1} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Website</FormLabel>
                      <FormControl>
                        <Input type="url" placeholder="https://…" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="description"
                rules={{
                  maxLength: {
                    value: DESCRIPTION_MAX_LENGTH,
                    message: `Maximal ${DESCRIPTION_MAX_LENGTH} Zeichen.`,
                  },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Beschreibung der Agentur</FormLabel>
                    <FormControl>
                      <Textarea rows={4} maxLength={DESCRIPTION_MAX_LENGTH} {...field} />
                    </FormControl>
                    <div className="flex justify-end text-xs text-muted-foreground">
                      {description.length} / {DESCRIPTION_MAX_LENGTH}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            <Separator />

            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">② DMW-Lizenz</h2>
              <Alert variant="info">
                <AlertDescription>
                  Nur DMW-lizenzierte Agenturen können auf FilNurse aktiv vermitteln. Ihre
                  Lizenznummer wird vom FilNurse-Team verifiziert.
                </AlertDescription>
              </Alert>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="dmwLicenseNumber"
                  rules={{ required: 'DMW-Lizenznummer ist ein Pflichtfeld.' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>DMW-Lizenznummer *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dmwLicenseExpiry"
                  rules={{ required: 'DMW-Lizenz gültig bis ist ein Pflichtfeld.' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>DMW-Lizenz gültig bis *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </section>

            <Separator />

            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">③ Standort & Kontakt</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              </div>
            </section>

            <Separator />

            <section className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">④ Spezialisierungen *</h2>
              <p className="text-sm text-muted-foreground">
                Welche Fachrichtungen bedienen Sie vorrangig?
              </p>
              <FormField
                control={form.control}
                name="specializations"
                rules={{
                  validate: (value) =>
                    value.length > 0 || 'Mindestens eine Spezialisierung muss ausgewählt werden.',
                }}
                render={() => (
                  <FormItem>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {SPECIALIZATION_OPTIONS.map((option) => (
                        <div key={option} className="flex items-center gap-2">
                          <Checkbox
                            id={`specialization-${option}`}
                            checked={specializations.includes(option)}
                            onCheckedChange={(checked) => {
                              const next =
                                checked === true
                                  ? [...specializations, option]
                                  : specializations.filter((value) => value !== option);
                              form.setValue('specializations', next, { shouldValidate: true });
                            }}
                          />
                          <Label htmlFor={`specialization-${option}`}>{option}</Label>
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>
          </div>
        </main>
      </form>
    </Form>
  );
}
