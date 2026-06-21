import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { apiClient } from '@/api/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

type VerifyStatus = 'verifying' | 'success' | 'error';

function readErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
  }
  return 'Der Bestätigungslink ist ungültig oder abgelaufen.';
}

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<VerifyStatus>(token ? 'verifying' : 'error');
  const [error, setError] = useState<string | null>(
    token ? null : 'Es fehlt ein Bestätigungstoken in diesem Link.',
  );

  useEffect(() => {
    if (!token) {
      return;
    }
    let cancelled = false;
    apiClient
      .get('/auth/verify-email', { params: { token } })
      .then(() => {
        if (!cancelled) setStatus('success');
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setStatus('error');
          setError(readErrorMessage(err));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <main className="flex items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm text-center">
        <CardHeader>
          {status === 'verifying' && (
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-muted-foreground" />
          )}
          {status === 'success' && <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />}
          {status === 'error' && <XCircle className="mx-auto h-10 w-10 text-destructive" />}

          <CardTitle>
            {status === 'verifying' && 'E-Mail wird bestätigt …'}
            {status === 'success' && 'E-Mail bestätigt'}
            {status === 'error' && 'Bestätigung fehlgeschlagen'}
          </CardTitle>
          <CardDescription>
            {status === 'success' &&
              'Dein Konto ist jetzt aktiviert. Du kannst dich anmelden.'}
            {status === 'error' && error}
          </CardDescription>
        </CardHeader>
        {status !== 'verifying' && (
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/login">Zur Anmeldung</Link>
            </Button>
          </CardContent>
        )}
      </Card>
    </main>
  );
}
