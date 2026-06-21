import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore, type UserRole } from '@/auth/auth.store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'NURSE', label: 'Pflegekraft' },
  { value: 'HOSPITAL_ADMIN', label: 'Krankenhaus' },
  { value: 'OPERATOR', label: 'Operator' },
];

// Landing-Page-CTAs verlinken mit ?role=nurse|hospital, um die Auswahl
// vorzubelegen — "hospital" statt "HOSPITAL_ADMIN" in der URL, weil das die
// nutzerseitige Begrifflichkeit ist (UX-Spec: "Klinik"), nicht der interne
// Rollen-Enum-Wert.
function roleFromQueryParam(value: string | null): UserRole {
  if (value === 'hospital') return 'HOSPITAL_ADMIN';
  return 'NURSE';
}

interface RegisterFormValues {
  email: string;
  password: string;
  role: UserRole;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const register = useAuthStore((state) => state.register);
  const error = useAuthStore((state) => state.error);
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<RegisterFormValues>({
    defaultValues: {
      email: '',
      password: '',
      role: roleFromQueryParam(searchParams.get('role')),
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setSubmitting(true);
    try {
      const { email, verificationToken } = await register(
        values.email,
        values.password,
        values.role,
      );
      navigate('/check-email', { replace: true, state: { email, verificationToken } });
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
          <CardTitle>Registrieren</CardTitle>
          <CardDescription>Erstelle dein FilNurse-Konto.</CardDescription>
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
                rules={{ required: true, minLength: 8 }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Passwort</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="new-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rolle</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ROLE_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              {error && <ErrorAlert>{error}</ErrorAlert>}
              <Button type="submit" loading={submitting} className="w-full">
                {submitting ? 'Registrieren …' : 'Registrieren'}
              </Button>
            </form>
          </Form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Schon ein Konto?{' '}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Anmelden
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
