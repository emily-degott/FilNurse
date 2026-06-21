import { useForm } from 'react-hook-form';
import type { OnboardingFormState } from '../types';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';

interface PersonalDataStepProps {
  form: OnboardingFormState;
  onChange: (patch: Partial<OnboardingFormState>) => void;
  onNext: () => Promise<void>;
  apiError: string | null;
  submitting: boolean;
}

interface PersonalDataValues {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  phoneNumber: string;
}

export function PersonalDataStep({
  form: state,
  onChange,
  onNext,
  apiError,
  submitting,
}: PersonalDataStepProps) {
  const form = useForm<PersonalDataValues>({
    defaultValues: {
      firstName: state.firstName,
      lastName: state.lastName,
      dateOfBirth: state.dateOfBirth,
      nationality: state.nationality,
      phoneNumber: state.phoneNumber,
    },
  });

  async function onSubmit(values: PersonalDataValues) {
    onChange(values);
    await onNext();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Persönliche Daten</h2>
        <FormField
          control={form.control}
          name="firstName"
          rules={{ required: 'Vorname ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vorname</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="lastName"
          rules={{ required: 'Nachname ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nachname</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dateOfBirth"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Geburtsdatum</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="nationality"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nationalität</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phoneNumber"
          rules={{ required: 'Telefonnummer ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefonnummer</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="+49 …" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {apiError && <ErrorAlert>{apiError}</ErrorAlert>}
        <Button type="submit" loading={submitting} className="self-end">
          {submitting ? 'Speichern …' : 'Weiter'}
        </Button>
      </form>
    </Form>
  );
}
