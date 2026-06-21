import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/auth/auth.store';
import { deleteAccount } from '@/api/account';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export function AccountSettingsPage() {
  const user = useAuthStore((state) => state.user);
  const clear = useAuthStore((state) => state.clear);
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteAccount();
      clear();
      navigate('/login', { replace: true });
    } catch {
      setError('Konto konnte nicht gelöscht werden. Bitte versuche es erneut.');
      setDeleting(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Einstellungen</CardTitle>
          <CardDescription>Angemeldet als {user?.email}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {error && <ErrorAlert>{error}</ErrorAlert>}

          <div className="flex flex-col gap-2 rounded-md border border-destructive/30 p-4">
            <h3 className="text-sm font-semibold text-destructive">Konto löschen</h3>
            <p className="text-sm text-muted-foreground">
              Dein Konto wird deaktiviert und nach Ablauf der gesetzlichen Aufbewahrungsfrist
              endgültig gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.
            </p>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive" size="sm" className="mt-2 w-fit">
                  Konto löschen
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Konto wirklich löschen?</DialogTitle>
                  <DialogDescription>
                    Du wirst sofort abgemeldet und kannst dich nicht mehr einloggen.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="destructive" disabled={deleting} onClick={() => void handleDelete()}>
                    {deleting ? 'Wird gelöscht…' : 'Endgültig löschen'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
