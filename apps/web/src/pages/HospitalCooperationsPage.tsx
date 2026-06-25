import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { listHospitalRelations, type HospitalRelation, type RelationStatus } from '@/api/hospital';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorAlert } from '@/components/ui/alert';

const STATUS_LABEL: Record<RelationStatus, string> = {
  pending: 'Ausstehend',
  active: 'Aktiv',
  paused: 'Pausiert',
  ended: 'Beendet',
};

const STATUS_VARIANT: Record<RelationStatus, 'default' | 'secondary' | 'destructive'> = {
  pending: 'secondary',
  active: 'default',
  paused: 'secondary',
  ended: 'destructive',
};

export function HospitalCooperationsPage() {
  const [relations, setRelations] = useState<HospitalRelation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listHospitalRelations()
      .then(setRelations)
      .catch(() => setError('Kooperationen konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Kooperationen</CardTitle>
          <p className="text-sm text-muted-foreground">
            Vermittlungsagenturen, mit denen ihr aktuell zusammenarbeitet.
          </p>
        </CardHeader>
        <CardContent>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : relations.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Noch keine Agenturpartner zugeordnet. Sobald eine Agentur eure Anfrage übernimmt,
              erscheint sie hier.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {relations.map((relation) => (
                <li key={relation.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{relation.agencyName}</p>
                      {relation.startDate && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          Seit {new Date(relation.startDate).toLocaleDateString('de-DE')}
                        </p>
                      )}
                    </div>
                    <Badge variant={STATUS_VARIANT[relation.status]}>{STATUS_LABEL[relation.status]}</Badge>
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
