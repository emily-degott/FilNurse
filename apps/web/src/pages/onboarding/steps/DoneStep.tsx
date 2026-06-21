import type { CaseStatusResponse } from '@/api/nurse';
import { Button } from '@/components/ui/button';

interface DoneStepProps {
  caseStatus: CaseStatusResponse | null;
  onGoToDashboard: () => void;
}

export function DoneStep({ caseStatus, onGoToDashboard }: DoneStepProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
        ✓
      </div>
      <h2 className="text-lg font-semibold text-foreground">Fertig!</h2>
      <p className="text-sm text-muted-foreground">Deine Bewerbung wurde erfolgreich eingereicht.</p>
      {caseStatus && (
        <p className="text-sm">
          Aktueller Status: <strong className="text-foreground">{caseStatus.status}</strong>
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        Ein Operator prüft deine Unterlagen und meldet sich, falls noch etwas fehlt.
      </p>
      <Button type="button" onClick={onGoToDashboard}>
        Zum Dashboard
      </Button>
    </div>
  );
}
