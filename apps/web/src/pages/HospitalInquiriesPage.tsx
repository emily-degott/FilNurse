import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { listHospitalInquiries, type SentHospitalInquiry, type InquiryStatus } from '@/api/hospital';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorAlert } from '@/components/ui/alert';

const STATUS_LABEL: Record<InquiryStatus, string> = {
  open: 'Offen',
  acknowledged: 'Bestätigt',
  declined: 'Abgelehnt',
  converted: 'Übernommen',
};

const STATUS_VARIANT: Record<InquiryStatus, 'default' | 'secondary' | 'destructive'> = {
  open: 'secondary',
  acknowledged: 'default',
  declined: 'destructive',
  converted: 'default',
};

export function HospitalInquiriesPage() {
  const [inquiries, setInquiries] = useState<SentHospitalInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listHospitalInquiries()
      .then(setInquiries)
      .catch(() => setError('Anfragen konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Anfragen</CardTitle>
          <p className="text-sm text-muted-foreground">
            Eure gesendeten Anfragen an Vermittlungsagenturen und deren Status.
          </p>
        </CardHeader>
        <CardContent>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : inquiries.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Anfragen gesendet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {inquiries.map((inquiry) => (
                <li key={inquiry.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{inquiry.agencyName}</p>
                      {inquiry.specialty && (
                        <p className="mt-1 text-sm text-muted-foreground">{inquiry.specialty}</p>
                      )}
                      <p className="mt-1 text-sm text-muted-foreground">{inquiry.message}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Gesendet am {new Date(inquiry.createdAt).toLocaleDateString('de-DE')}
                      </p>
                    </div>
                    <Badge variant={STATUS_VARIANT[inquiry.status]}>{STATUS_LABEL[inquiry.status]}</Badge>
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
