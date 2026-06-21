import { useEffect, useState } from 'react';
import {
  getInactiveUsers,
  updateUserStatus,
  type InactiveUserItem,
  type UserStatus,
} from '@/api/operator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ErrorAlert } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

const STATUS_LABEL: Record<UserStatus, string> = {
  active: 'Aktiv',
  suspended: 'Gesperrt',
  deleted: 'Gelöscht',
};

export function OperatorUsers() {
  const [users, setUsers] = useState<InactiveUserItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  useEffect(() => {
    getInactiveUsers(0)
      .then(setUsers)
      .catch(() => setError('Nutzerliste konnte nicht geladen werden.'));
  }, []);

  async function handleStatusChange(userId: string, status: UserStatus) {
    setActingId(userId);
    setError(null);
    try {
      await updateUserStatus(userId, status);
      const data = await getInactiveUsers(0);
      setUsers(data);
    } catch {
      setError('Status konnte nicht geändert werden.');
    } finally {
      setActingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Nutzer</CardTitle>
          <CardDescription>Account-Hygiene: Status verwalten, inaktive Konten sperren.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {error && <ErrorAlert>{error}</ErrorAlert>}
          {!users && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
          {users?.length === 0 && (
            <p className="text-sm text-muted-foreground">Keine Nutzer gefunden.</p>
          )}
          {users?.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between gap-4 rounded-md border border-border p-3"
            >
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{u.email}</span>
                <span className="text-xs text-muted-foreground">
                  {u.role} · zuletzt aktiv:{' '}
                  {u.lastActiveAt ? new Date(u.lastActiveAt).toLocaleString('de-DE') : 'nie'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={u.status === 'active' ? 'default' : 'secondary'}>
                  {STATUS_LABEL[u.status]}
                </Badge>
                {u.status === 'active' && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={actingId === u.id}
                    onClick={() => void handleStatusChange(u.id, 'suspended')}
                  >
                    Sperren
                  </Button>
                )}
                {u.status === 'suspended' && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={actingId === u.id}
                    onClick={() => void handleStatusChange(u.id, 'active')}
                  >
                    Entsperren
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
