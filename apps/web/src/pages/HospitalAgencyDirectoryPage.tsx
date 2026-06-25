import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  createHospitalInquiry,
  listAgencyDirectory,
  type AgencyDirectoryItem,
  type InquiryUrgency,
} from '@/api/hospital';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const URGENCY_LABEL: Record<InquiryUrgency, string> = {
  low: 'Niedrig',
  medium: 'Mittel',
  high: 'Hoch',
};

const ALPHABET = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));

interface InquiryFormValues {
  specialty: string;
  urgency: InquiryUrgency | '';
  message: string;
}

function SendInquiryDialog({ agency }: { agency: AgencyDirectoryItem }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const form = useForm<InquiryFormValues>({
    defaultValues: { specialty: '', urgency: '', message: '' },
  });

  async function onSubmit(values: InquiryFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      await createHospitalInquiry({
        agencyId: agency.id,
        message: values.message,
        ...(values.specialty.trim() && { specialty: values.specialty.trim() }),
        ...(values.urgency && { urgency: values.urgency }),
      });
      setSuccess(true);
      form.reset({ specialty: '', urgency: '', message: '' });
    } catch {
      setError('Anfrage konnte nicht gesendet werden.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) setSuccess(false);
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm">Anfrage senden</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Anfrage an {agency.name}</DialogTitle>
        </DialogHeader>
        {success ? (
          <p className="text-sm text-muted-foreground">
            Anfrage wurde gesendet. Du findest sie unter „Anfragen“.
          </p>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="specialty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fachrichtung (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="urgency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dringlichkeit (optional)</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Dringlichkeit wählen" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(['low', 'medium', 'high'] as InquiryUrgency[]).map((urgency) => (
                          <SelectItem key={urgency} value={urgency}>
                            {URGENCY_LABEL[urgency]}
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
                name="message"
                rules={{ required: 'Nachricht ist ein Pflichtfeld.' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nachricht</FormLabel>
                    <FormControl>
                      <Textarea rows={4} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {error && <ErrorAlert>{error}</ErrorAlert>}
              <Button type="submit" loading={submitting} className="w-full">
                {submitting ? 'Senden …' : 'Anfrage senden'}
              </Button>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function HospitalAgencyDirectoryPage() {
  const [agencies, setAgencies] = useState<AgencyDirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listAgencyDirectory()
      .then(setAgencies)
      .catch(() => setError('Agentur-Verzeichnis konnte nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, AgencyDirectoryItem[]>();
    for (const agency of agencies) {
      const letter = agency.name.charAt(0).toUpperCase();
      const key = ALPHABET.includes(letter) ? letter : '#';
      if (!map.has(key)) map.set(key, []);
      map.get(key)?.push(agency);
    }
    return map;
  }, [agencies]);

  const availableLetters = [...grouped.keys()].sort();

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Agentur-Verzeichnis</CardTitle>
            <p className="text-sm text-muted-foreground">
              Vermittlungsagenturen sind alphabetisch sortiert. Kandidatenprofile werden hier
              bewusst nicht angezeigt — nur eure Agentur kennt die Details zu ihren Kandidaten
              (RA 8042-konform).
            </p>
          </CardHeader>
        </Card>

        {error && <ErrorAlert>{error}</ErrorAlert>}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : agencies.length === 0 ? (
          <p className="text-sm text-muted-foreground">Noch keine Agenturen verfügbar.</p>
        ) : (
          <>
            <nav className="flex flex-wrap gap-1">
              {availableLetters.map((letter) => (
                <a
                  key={letter}
                  href={`#letter-${letter}`}
                  className="rounded-md px-2 py-1 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  {letter}
                </a>
              ))}
            </nav>

            <div className="flex flex-col gap-6">
              {availableLetters.map((letter) => (
                <div key={letter} id={`letter-${letter}`}>
                  <h2 className="mb-3 text-sm font-semibold text-muted-foreground">{letter}</h2>
                  <div className="flex flex-col gap-3">
                    {grouped.get(letter)?.map((agency) => (
                      <Card key={agency.id}>
                        <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-semibold text-foreground">{agency.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {agency.country}
                              {agency.teamSize != null && ` · Team: ${agency.teamSize}`}
                              {agency.candidateCount > 0 && ` · ${agency.candidateCount} Kandidaten im CRM`}
                            </p>
                            {agency.specializations.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {agency.specializations.map((specialization) => (
                                  <Badge key={specialization} variant="secondary">
                                    {specialization}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                          <SendInquiryDialog agency={agency} />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
