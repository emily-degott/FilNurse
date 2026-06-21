import { useState } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { deleteUnverifiedAccount } from '@/api/account';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';

interface DeleteUnverifiedFormValues {
  email: string;
  password: string;
}

function readErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    return data?.message ?? 'Konto konnte nicht gelöscht werden.';
  }
  return 'Konto konnte nicht gelöscht werden.';
}

export function DeleteUnverifiedAccountPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<DeleteUnverifiedFormValues>({
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: DeleteUnverifiedFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      await deleteUnverifiedAccount(values.email, values.password);
      navigate('/register', { replace: true });
    } catch (err) {
      setError(readErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Unbestätigtes Konto löschen</CardTitle>
          <CardDescription>
            Hast du dich registriert, aber nie die Bestätigungs-E-Mail erhalten oder bestätigt?
            Mit E-Mail und Passwort kannst du das Konto hier entfernen und dich danach neu
            registrieren.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="email"
                rules={{ required: true }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-Mail</FormLabel>
                    <FormControl>
                      <Input type="email" autoComplete="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                rules={{ required: true }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Passwort</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="current-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {error && <ErrorAlert>{error}</ErrorAlert>}
              <Button type="submit" variant="destructive" loading={submitting} className="w-full">
                {submitting ? 'Wird gelöscht …' : 'Konto löschen'}
              </Button>
            </form>
          </Form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            <Link to="/login" className="font-medium text-primary hover:underline">
              Zurück zur Anmeldung
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
