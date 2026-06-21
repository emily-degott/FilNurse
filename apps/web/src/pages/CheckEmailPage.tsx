import { Link, useLocation } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface CheckEmailLocationState {
  email?: string;
  verificationToken?: string;
}

export function CheckEmailPage() {
  const location = useLocation();
  const state = location.state as CheckEmailLocationState | null;
  const email = state?.email;
  const verificationToken = state?.verificationToken;

  return (
    <main className="flex items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm text-center">
        <CardHeader>
          <MailCheck className="mx-auto h-10 w-10 text-primary" />
          <CardTitle>Bitte E-Mail bestätigen</CardTitle>
          <CardDescription>
            {email
              ? `Wir haben eine Bestätigungs-E-Mail an ${email} gesendet.`
              : 'Wir haben dir eine Bestätigungs-E-Mail gesendet.'}{' '}
            Klicke auf den Link in der E-Mail, um dein Konto zu aktivieren.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Keine E-Mail erhalten? Bitte prüfe auch deinen Spam-Ordner.
          </p>
          {verificationToken && (
            <div className="rounded-md border border-dashed border-border p-3 text-left">
              <p className="text-xs font-medium text-muted-foreground">
                Dev-Modus: Verifikationslink (keine echte E-Mail)
              </p>
              <Button asChild variant="secondary" size="sm" className="mt-2 w-full">
                <Link to={`/verify-email?token=${verificationToken}`}>Jetzt bestätigen</Link>
              </Button>
            </div>
          )}
          <p className="text-sm">
            <Link to="/login" className="font-medium text-primary hover:underline">
              Zurück zur Anmeldung
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
