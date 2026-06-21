import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/auth/auth.store';
import { getNurseProfile, type NurseProfile } from '@/api/nurse';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export function NurseDashboard() {
  const user = useAuthStore((state) => state.user);
  const [profile, setProfile] = useState<NurseProfile | null>(null);

  useEffect(() => {
    getNurseProfile()
      .then(setProfile)
      .catch(() => {
        // Kein Profil vorhanden — Onboarding noch nicht gestartet.
      });
  }, []);

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Pflegekraft-Portal</CardTitle>
          <CardDescription>Angemeldet als {user?.email}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {profile && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">Profil-Vollständigkeit</span>
                <span className="text-muted-foreground">{profile.completeness.percent}%</span>
              </div>
              <Progress value={profile.completeness.percent} />
              {profile.completeness.missingFields.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  Noch offen: {profile.completeness.missingFields.join(', ')}
                </p>
              )}
            </div>
          )}
          <Link to="/nurse/onboarding">
            <Button type="button">Onboarding starten / fortsetzen</Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
