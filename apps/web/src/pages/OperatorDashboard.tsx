import { useAuthStore } from '@/auth/auth.store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function OperatorDashboard() {
  const user = useAuthStore((state) => state.user);

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Operator-Portal</CardTitle>
          <CardDescription>Angemeldet als {user?.email}</CardDescription>
        </CardHeader>
        <CardContent />
      </Card>
    </main>
  );
}
