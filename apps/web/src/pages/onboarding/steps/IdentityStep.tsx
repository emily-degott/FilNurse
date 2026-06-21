import { useForm } from 'react-hook-form';
import type { OnboardingFormState } from '../types';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';

interface IdentityStepProps {
  form: OnboardingFormState;
  onChange: (patch: Partial<OnboardingFormState>) => void;
  onNext: () => Promise<void>;
  onBack: () => void;
  apiError: string | null;
  submitting: boolean;
}

interface IdentityValues {
  passportNumber: string;
  passportExpiryDate: string;
  prcLicenseNumber: string;
  prcLicenseExpiryDate: string;
}

export function IdentityStep({
  form: state,
  onChange,
  onNext,
  onBack,
  apiError,
  submitting,
}: IdentityStepProps) {
  const form = useForm<IdentityValues>({
    defaultValues: {
      passportNumber: state.passportNumber,
      passportExpiryDate: state.passportExpiryDate,
      prcLicenseNumber: state.prcLicenseNumber,
      prcLicenseExpiryDate: state.prcLicenseExpiryDate,
    },
  });

  async function onSubmit(values: IdentityValues) {
    onChange(values);
    await onNext();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Ausweis &amp; PRC-Lizenz</h2>
        <FormField
          control={form.control}
          name="passportNumber"
          rules={{ required: 'Reisepassnummer ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reisepassnummer</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="passportExpiryDate"
          rules={{ required: 'Ablaufdatum des Reisepasses ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reisepass gültig bis</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="prcLicenseNumber"
          rules={{ required: 'PRC-Lizenznummer ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>PRC-Lizenznummer</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="prcLicenseExpiryDate"
          rules={{ required: 'Ablaufdatum der PRC-Lizenz ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>PRC-Lizenz gültig bis</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {apiError && <ErrorAlert>{apiError}</ErrorAlert>}
        <div className="flex justify-between">
          <Button type="button" variant="outline" onClick={onBack} disabled={submitting}>
            Zurück
          </Button>
          <Button type="submit" loading={submitting}>
            {submitting ? 'Speichern …' : 'Weiter'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
