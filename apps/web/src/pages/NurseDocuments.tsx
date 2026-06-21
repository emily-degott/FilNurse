import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function NurseDocuments() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Dokumente</CardTitle>
          <CardDescription>
            Ein eigenständiges Dokumenten-Center folgt in einer späteren Phase. Bis dahin können
            Dokumente über den Onboarding-Wizard hochgeladen werden.
          </CardDescription>
        </CardHeader>
        <CardContent />
      </Card>
    </main>
  );
}
