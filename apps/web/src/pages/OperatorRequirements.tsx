import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function OperatorRequirements() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Anforderungen</CardTitle>
          <CardDescription>
            Übersicht aller Klinik-Anforderungen — Operator-seitige Prüfung folgt in einer
            späteren Phase (siehe 04-meta-spec-planung.md).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Noch keine Funktionalität implementiert.</p>
        </CardContent>
      </Card>
    </main>
  );
}
