import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { listAgencyInquiries, updateAgencyInquiry, type AgencyInquiry } from '@/api/agency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';

const URGENCY_LABEL: Record<AgencyInquiry['urgency'], string> = {
  low: 'Niedrig',
  medium: 'Mittel',
  high: 'Hoch',
};

const URGENCY_VARIANT: Record<AgencyInquiry['urgency'], 'default' | 'secondary' | 'destructive'> = {
  low: 'secondary',
  medium: 'default',
  high: 'destructive',
};

export function AgencyInquiriesPage() {
  const [inquiries, setInquiries] = useState<AgencyInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    listAgencyInquiries()
      .then(setInquiries)
      .catch(() => setError('Anfragen konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleAccept(inquiry: AgencyInquiry) {
    setPendingId(inquiry.id);
    try {
      await updateAgencyInquiry(inquiry.id, 'converted');
      setInquiries((prev) => prev.filter((entry) => entry.id !== inquiry.id));
      toast.success('Kooperation gestartet');
    } catch {
      toast.error('Anfrage konnte nicht angenommen werden.');
    } finally {
      setPendingId(null);
    }
  }

  async function handleDecline(inquiry: AgencyInquiry) {
    setPendingId(inquiry.id);
    try {
      await updateAgencyInquiry(inquiry.id, 'declined');
      setInquiries((prev) => prev.filter((entry) => entry.id !== inquiry.id));
    } catch {
      toast.error('Anfrage konnte nicht abgelehnt werden.');
    } finally {
      setPendingId(null);
    }
  }

  const openInquiries = inquiries.filter((inquiry) => inquiry.status === 'open');

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Eingehende Klinik-Anfragen</CardTitle>
          <p className="text-sm text-muted-foreground">
            Kliniken, die Interesse an einer Zusammenarbeit mit eurer Agentur signalisiert haben.
          </p>
        </CardHeader>
        <CardContent>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : openInquiries.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Noch keine Anfragen von Kliniken eingegangen.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {openInquiries.map((inquiry) => (
                <li key={inquiry.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">{inquiry.hospitalName}</p>
                        {inquiry.specialty && (
                          <span className="text-sm text-muted-foreground">
                            Fachrichtung: {inquiry.specialty}
                          </span>
                        )}
                        <Badge variant={URGENCY_VARIANT[inquiry.urgency]}>
                          Dringlichkeit: {URGENCY_LABEL[inquiry.urgency]}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{inquiry.message}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Eingegangen: {new Date(inquiry.createdAt).toLocaleDateString('de-DE')}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button
                        size="sm"
                        loading={pendingId === inquiry.id}
                        onClick={() => void handleAccept(inquiry)}
                      >
                        Annehmen
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={pendingId === inquiry.id}
                        onClick={() => void handleDecline(inquiry)}
                      >
                        Ablehnen
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
