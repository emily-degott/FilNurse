import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  createInvoice,
  listInvoices,
  updateInvoiceStatus,
  type Invoice,
  type InvoiceStatus,
} from '@/api/agency';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ErrorAlert } from '@/components/ui/alert';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const STATUS_LABEL: Record<InvoiceStatus, string> = {
  draft: 'Entwurf',
  sent: 'Gesendet',
  paid: 'Bezahlt',
  overdue: 'Überfällig',
  cancelled: 'Storniert',
};

const STATUS_VARIANT: Record<InvoiceStatus, 'default' | 'secondary' | 'destructive'> = {
  draft: 'secondary',
  sent: 'secondary',
  paid: 'default',
  overdue: 'destructive',
  cancelled: 'destructive',
};

interface InvoiceFormValues {
  amountEur: string;
  dueDate: string;
  description: string;
}

function CreateInvoiceDialog({ onCreated }: { onCreated: (invoice: Invoice) => void }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<InvoiceFormValues>({
    defaultValues: { amountEur: '', dueDate: '', description: '' },
  });

  async function onSubmit(values: InvoiceFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      const invoice = await createInvoice({
        amountEur: Number(values.amountEur),
        ...(values.dueDate && { dueDate: values.dueDate }),
        ...(values.description.trim() && { description: values.description.trim() }),
      });
      onCreated(invoice);
      form.reset({ amountEur: '', dueDate: '', description: '' });
      setOpen(false);
    } catch {
      setError('Rechnung konnte nicht erstellt werden.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Rechnung erstellen</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rechnung erstellen</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="amountEur"
              rules={{ required: 'Betrag ist ein Pflichtfeld.' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Betrag (EUR)</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fälligkeitsdatum (optional)</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Beschreibung (optional)</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <ErrorAlert>{error}</ErrorAlert>}
            <Button type="submit" loading={submitting} className="w-full">
              {submitting ? 'Erstellen …' : 'Rechnung erstellen'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function InvoiceActions({
  invoice,
  onUpdated,
}: {
  invoice: Invoice;
  onUpdated: (invoice: Invoice) => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  async function setStatus(status: InvoiceStatus) {
    setSubmitting(true);
    try {
      const updated = await updateInvoiceStatus(invoice.id, status);
      onUpdated(updated);
    } finally {
      setSubmitting(false);
    }
  }

  if (invoice.status === 'draft') {
    return (
      <Button size="sm" variant="outline" loading={submitting} onClick={() => void setStatus('sent')}>
        Als gesendet markieren
      </Button>
    );
  }
  if (invoice.status === 'sent' || invoice.status === 'overdue') {
    return (
      <Button size="sm" variant="outline" loading={submitting} onClick={() => void setStatus('paid')}>
        Als bezahlt markieren
      </Button>
    );
  }
  return null;
}

export function AgencyInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listInvoices()
      .then(setInvoices)
      .catch(() => setError('Rechnungen konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  function handleUpdated(updated: Invoice) {
    setInvoices((prev) => prev.map((invoice) => (invoice.id === updated.id ? updated : invoice)));
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Rechnungen</CardTitle>
            <CreateInvoiceDialog onCreated={(invoice) => setInvoices((prev) => [invoice, ...prev])} />
          </div>
        </CardHeader>
        <CardContent>
          {error && <ErrorAlert>{error}</ErrorAlert>}
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Rechnungen erstellt.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Nummer</th>
                    <th className="px-3 py-2 font-medium">Klinik</th>
                    <th className="px-3 py-2 font-medium">Betrag</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Fälligkeit</th>
                    <th className="px-3 py-2 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-border">
                      <td className="px-3 py-2 font-medium text-foreground">{invoice.number}</td>
                      <td className="px-3 py-2 text-muted-foreground">{invoice.hospitalName ?? '—'}</td>
                      <td className="px-3 py-2 text-muted-foreground">{invoice.amountEur} €</td>
                      <td className="px-3 py-2">
                        <Badge variant={STATUS_VARIANT[invoice.status]}>{STATUS_LABEL[invoice.status]}</Badge>
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">
                        {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('de-DE') : '—'}
                      </td>
                      <td className="px-3 py-2">
                        <InvoiceActions invoice={invoice} onUpdated={handleUpdated} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
