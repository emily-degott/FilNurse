import { useState, type FormEvent } from 'react';
import type { DocumentType, NurseDocument } from '@/api/nurse';
import { isDocumentTypeSubmitted, REQUIRED_DOCUMENT_TYPES } from '../types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

interface DocumentsStepProps {
  documents: NurseDocument[];
  onUpload: (type: DocumentType, fileUrl: string, expiresAt: string) => Promise<void>;
  onNext: () => void;
  onBack: () => void;
  apiError: string | null;
  submitting: boolean;
}

export function DocumentsStep({
  documents,
  onUpload,
  onNext,
  onBack,
  apiError,
  submitting,
}: DocumentsStepProps) {
  const [type, setType] = useState<DocumentType>(REQUIRED_DOCUMENT_TYPES[0].value);
  const [fileUrl, setFileUrl] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleAddDocument(event: FormEvent) {
    event.preventDefault();
    if (!fileUrl.trim()) {
      setValidationError('Bitte eine Datei-URL angeben.');
      return;
    }
    setValidationError(null);
    await onUpload(type, fileUrl.trim(), expiresAt);
    setFileUrl('');
    setExpiresAt('');
  }

  function handleNext() {
    if (documents.length === 0) {
      setValidationError('Bitte mindestens ein Dokument hochladen.');
      return;
    }
    setValidationError(null);
    onNext();
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-foreground">Dokumente hochladen</h2>
      <p className="text-sm text-muted-foreground">
        Bereits eingereicht: {documents.length} von {REQUIRED_DOCUMENT_TYPES.length} empfohlenen
        Dokumenten.
      </p>
      <ul className="flex flex-col gap-1 rounded-md border border-border bg-secondary/40 p-3 text-sm">
        {REQUIRED_DOCUMENT_TYPES.map((docType) => {
          const submitted = isDocumentTypeSubmitted(documents, docType.value);
          return (
            <li
              key={docType.value}
              className={cn('flex items-center gap-2', submitted ? 'text-foreground' : 'text-muted-foreground')}
            >
              <span className={cn('font-medium', submitted ? 'text-primary' : '')}>
                {submitted ? '✓' : '○'}
              </span>
              {docType.label}
            </li>
          );
        })}
      </ul>
      <form onSubmit={handleAddDocument} className="flex flex-col gap-4 rounded-md border border-border p-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="documentType">Dokumenttyp</Label>
          <Select value={type} onValueChange={(value) => setType(value as DocumentType)}>
            <SelectTrigger id="documentType">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REQUIRED_DOCUMENT_TYPES.map((docType) => (
                <SelectItem key={docType.value} value={docType.value}>
                  {docType.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="fileUrl">Datei-URL</Label>
          <Input
            id="fileUrl"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="https://…"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="expiresAt">Ablaufdatum (optional)</Label>
          <Input id="expiresAt" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
        </div>
        {(validationError ?? apiError) && <ErrorAlert>{validationError ?? apiError}</ErrorAlert>}
        <Button type="submit" variant="secondary" loading={submitting} className="self-start">
          {submitting ? 'Lädt hoch …' : 'Dokument hinzufügen'}
        </Button>
      </form>
      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack} disabled={submitting}>
          Zurück
        </Button>
        <Button type="button" onClick={handleNext} disabled={submitting}>
          Weiter
        </Button>
      </div>
    </div>
  );
}
