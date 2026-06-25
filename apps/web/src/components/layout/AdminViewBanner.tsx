import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useViewAsStore } from '@/auth/viewAs.store';
import { Button } from '@/components/ui/button';

const TYPE_LABEL: Record<'public' | 'agency' | 'hospital', string> = {
  public: 'Öffentliche Ansicht',
  agency: 'Agentur-Ansicht',
  hospital: 'Klinik-Ansicht',
};

export function AdminViewBanner() {
  const viewAs = useViewAsStore();
  const navigate = useNavigate();

  if (!viewAs.active) return null;

  function handleBack() {
    viewAs.deactivate();
    navigate('/operator/dashboard');
  }

  return (
    <div className="sticky top-14 z-40 flex w-full items-center justify-between gap-4 border-b border-amber-200 bg-amber-50 px-4 py-2 text-amber-900">
      <p className="text-sm font-medium">
        🔍 Admin-Vorschau · {TYPE_LABEL[viewAs.type]}
        {viewAs.type !== 'public' && ` · ${viewAs.targetName}`}
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={handleBack}
        className="border-amber-300 bg-transparent text-amber-900 hover:bg-amber-100"
      >
        Zurück zu Admin
        <X className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
