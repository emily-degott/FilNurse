import { useForm, useWatch } from 'react-hook-form';
import type { OnboardingFormState } from '../types';
import {
  ADAPTATION_MEASURE_OPTIONS,
  LANGUAGE_CERTIFICATE_TYPE_OPTIONS,
  LANGUAGE_LEVEL_OPTIONS,
  RECOGNITION_STATUS_OPTIONS,
} from '../types';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';

interface QualificationStepProps {
  form: OnboardingFormState;
  onChange: (patch: Partial<OnboardingFormState>) => void;
  onNext: () => Promise<void>;
  onBack: () => void;
  apiError: string | null;
  submitting: boolean;
}

interface QualificationValues {
  qualification: string;
  specialization: string;
  yearsExperience: string;
  languageLevel: string;
  languageCertificateType: string;
  recognitionStatus: string;
  adaptationMeasureRequired: string;
  preferredRegion: string;
  availableFrom: string;
}

export function QualificationStep({
  form: state,
  onChange,
  onNext,
  onBack,
  apiError,
  submitting,
}: QualificationStepProps) {
  const form = useForm<QualificationValues>({
    defaultValues: {
      qualification: state.qualification,
      specialization: state.specialization,
      yearsExperience: state.yearsExperience,
      languageLevel: state.languageLevel,
      languageCertificateType: state.languageCertificateType,
      recognitionStatus: state.recognitionStatus,
      adaptationMeasureRequired: state.adaptationMeasureRequired,
      preferredRegion: state.preferredRegion,
      availableFrom: state.availableFrom,
    },
  });

  async function onSubmit(values: QualificationValues) {
    onChange(values);
    await onNext();
  }

  const recognitionStatus = useWatch({ control: form.control, name: 'recognitionStatus' });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Qualifikationen &amp; Verfügbarkeit</h2>
        <FormField
          control={form.control}
          name="qualification"
          rules={{ required: 'Qualifikation ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Qualifikation</FormLabel>
              <FormControl>
                <Input placeholder="z. B. Registered Nurse" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="specialization"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fachrichtung</FormLabel>
              <FormControl>
                <Input placeholder="z. B. Intensivpflege" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="yearsExperience"
          rules={{
            required: 'Berufserfahrung ist ein Pflichtfeld.',
            validate: (value) => !value || Number(value) >= 0 || 'Berufserfahrung darf nicht negativ sein.',
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Berufserfahrung (Jahre)</FormLabel>
              <FormControl>
                <Input type="number" min={0} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="languageLevel"
          rules={{ required: 'Sprachniveau ist ein Pflichtfeld.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sprachniveau (Deutsch)</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Niveau wählen" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {LANGUAGE_LEVEL_OPTIONS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="languageCertificateType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sprachzertifikat von</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Aussteller wählen" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {LANGUAGE_CERTIFICATE_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="recognitionStatus"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Anerkennungsstatus</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Status wählen" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {RECOGNITION_STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        {recognitionStatus === 'PARTIAL' && (
          <FormField
            control={form.control}
            name="adaptationMeasureRequired"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Erforderliche Anpassungsmaßnahme</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Maßnahme wählen" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {ADAPTATION_MEASURE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="preferredRegion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Wunschregion</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="availableFrom"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Verfügbar ab</FormLabel>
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
