import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { listHospitalMatches, type HospitalMatch, type HospitalMatchStatus } from '@/api/hospital';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorAlert } from '@/components/ui/alert';

const STATUS_LABEL: Partial<Record<HospitalMatchStatus, string>> = {
  proposed: 'Vorgeschlagen',
  accepted: 'Angenommen',
  rejected: 'Abgelehnt',
  withdrawn: 'Zurückgezogen',
};

const STATUS_VARIANT: Partial<Record<HospitalMatchStatus, 'default' | 'secondary' | 'destructive'>> = {
  proposed: 'secondary',
  accepted: 'default',
  rejected: 'destructive',
  withdrawn: 'destructive',
};

export function HospitalMatchesPage() {
  const [matches, setMatches] = useState<HospitalMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listHospitalMatches()
      .then(setMatches)
      .catch(() => setError('Matches konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Matches</CardTitle>
          <p className="text-sm text-muted-foreground">
            Vorschläge von Agenturen für eure offenen Fälle — Kandidatendetails verwaltet
            ausschließlich die vermittelnde Agentur.
          </p>
        </CardHeader>
        <CardContent>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : matches.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Matches vorgeschlagen.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {matches.map((match) => (
                <li key={match.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{match.agencyName}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {match.candidateCount} Kandidat(en) · Eingegangen am{' '}
                        {new Date(match.createdAt).toLocaleDateString('de-DE')}
                      </p>
                    </div>
                    <Badge variant={STATUS_VARIANT[match.status] ?? 'secondary'}>
                      {STATUS_LABEL[match.status] ?? match.status}
                    </Badge>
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
