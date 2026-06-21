import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '@/auth/auth.store';
import { getAgency, type AgencyOverview } from '@/api/agency';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ErrorAlert } from '@/components/ui/alert';

const STATUS_LABEL: Record<AgencyOverview['status'], string> = {
  trial: 'Trial',
  active: 'Aktiv',
  suspended: 'Gesperrt',
};

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
      </CardHeader>
    </Card>
  );
}

export function AgencyDashboard() {
  const user = useAuthStore((state) => state.user);
  const agencyId = user?.agencyId ?? null;
  const [agency, setAgency] = useState<AgencyOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(agencyId !== null);

  useEffect(() => {
    if (!agencyId) return;
    getAgency(agencyId)
      .then(setAgency)
      .catch(() => setError('Agentur-Daten konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, [agencyId]);

  if (!agencyId) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <ErrorAlert>Kein Agentur-Konto zugeordnet.</ErrorAlert>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (error || !agency) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <ErrorAlert>{error ?? 'Agentur-Daten konnten nicht geladen werden.'}</ErrorAlert>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{agency.name}</CardTitle>
              <Badge variant={agency.status === 'active' ? 'default' : 'secondary'}>
                {STATUS_LABEL[agency.status]}
              </Badge>
            </div>
            <CardDescription>
              {agency.country} · Angemeldet als {user?.email}
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Aktive Pflegekräfte" value={agency.activeNurseCount} />
          <StatCard label="Laufende Cases" value={agency.openCaseCount} />
          <StatCard label="Verbundene Kliniken" value={agency.connectedHospitalCount} />
        </div>

        <Tabs defaultValue="pflegekraefte">
          <TabsList>
            <TabsTrigger value="pflegekraefte" id="pflegekraefte">
              Pflegekräfte
            </TabsTrigger>
            <TabsTrigger value="kliniken" id="kliniken">
              Kliniken
            </TabsTrigger>
            <TabsTrigger value="cases" id="cases">
              Cases
            </TabsTrigger>
          </TabsList>
          <TabsContent value="pflegekraefte">
            <Card>
              <CardHeader>
                <CardTitle>Pflegekräfte</CardTitle>
                <CardDescription>
                  {agency.activeNurseCount === 0
                    ? 'Noch keine Pflegekräfte angelegt.'
                    : `${agency.activeNurseCount} Pflegekräfte zugeordnet.`}
                </CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>
          <TabsContent value="kliniken">
            <Card>
              <CardHeader>
                <CardTitle>Kliniken</CardTitle>
                <CardDescription>
                  {agency.connectedHospitalCount === 0
                    ? 'Noch keine Klinik-Beziehungen angelegt.'
                    : `${agency.connectedHospitalCount} Kliniken verbunden.`}
                </CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>
          <TabsContent value="cases">
            <Card>
              <CardHeader>
                <CardTitle>Cases</CardTitle>
                <CardDescription>
                  {agency.openCaseCount === 0
                    ? 'Noch keine laufenden Vermittlungsfälle.'
                    : `${agency.openCaseCount} laufende Cases.`}
                </CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
