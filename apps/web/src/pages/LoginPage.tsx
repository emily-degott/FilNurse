import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/auth/auth.store';
import { roleHome } from '@/auth/roleHome';
import { getAgencyProfile } from '@/api/agency';
import { getHospitalProfile } from '@/api/hospital';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';

interface LoginFormValues {
  email: string;
  password: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const error = useAuthStore((state) => state.error);
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<LoginFormValues>({ defaultValues: { email: '', password: '' } });

  async function onSubmit(values: LoginFormValues) {
    setSubmitting(true);
    try {
      await login(values.email, values.password);
      const user = useAuthStore.getState().user;
      if (!user) {
        navigate('/login', { replace: true });
        return;
      }

      if (user.role === 'AGENCY_ADMIN') {
        const profile = await getAgencyProfile();
        navigate(profile.completeness.percent === 0 ? '/agency/profile' : roleHome(user.role), {
          replace: true,
        });
        return;
      }

      if (user.role === 'HOSPITAL_ADMIN') {
        const profile = await getHospitalProfile();
        navigate(
          !profile || profile.completeness.percent === 0 ? '/hospital/profile' : roleHome(user.role),
          { replace: true },
        );
        return;
      }

      navigate(roleHome(user.role), { replace: true });
    } catch {
      // error is surfaced via the store's `error` field
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Anmelden</CardTitle>
          <CardDescription>Willkommen zurück bei FilNurse.</CardDescription>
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
              <Button type="submit" loading={submitting} className="w-full">
                {submitting ? 'Anmelden …' : 'Anmelden'}
              </Button>
            </form>
          </Form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            <Link to="/forgot-password" className="font-medium text-primary hover:underline">
              Passwort vergessen?
            </Link>
          </p>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Noch kein Konto?{' '}
            <Link to="/register" className="font-medium text-primary hover:underline">
              Registrieren
            </Link>
          </p>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            E-Mail bereits registriert, aber nie bestätigt?{' '}
            <Link to="/delete-unverified-account" className="font-medium text-primary hover:underline">
              Konto löschen
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
