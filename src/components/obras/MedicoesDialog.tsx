import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { parseSafeDate } from '@/lib/safeDate';
import { ObraMedicao, useAddMedicao, useDeleteMedicao } from '@/hooks/useObras';

const brl = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  obraId: string;
  obraObjeto: string;
  medicoes: ObraMedicao[];
}

const MedicoesDialog = ({ open, onOpenChange, obraId, obraObjeto, medicoes }: Props) => {
  const add = useAddMedicao();
  const del = useDeleteMedicao();
  const [f, setF] = useState({ data_medicao: '', percentual: '', valor_medido: '', descricao: '', foto_url: '' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await add.mutateAsync({
      obra_id: obraId,
      data_medicao: f.data_medicao,
      percentual: Math.min(100, Math.max(0, Math.round(Number(f.percentual || 0)))),
      valor_medido: Number((f.valor_medido || '0').replace(',', '.')),
      descricao: f.descricao || null,
      foto_url: f.foto_url || null,
    });
    setF({ data_medicao: '', percentual: '', valor_medido: '', descricao: '', foto_url: '' });
  };

  const sorted = [...medicoes].sort((a, b) => b.data_medicao.localeCompare(a.data_medicao));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>Medições — {obraObjeto}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1"><Label htmlFor="med-data">Data *</Label>
            <Input id="med-data" type="date" required value={f.data_medicao} onChange={(e) => setF({ ...f, data_medicao: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="med-pct">Execução física acumulada (%) *</Label>
            <Input id="med-pct" type="number" min={0} max={100} required value={f.percentual} onChange={(e) => setF({ ...f, percentual: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="med-valor">Valor medido (R$)</Label>
            <Input id="med-valor" inputMode="decimal" value={f.valor_medido} onChange={(e) => setF({ ...f, valor_medido: e.target.value })} /></div>
          <div className="space-y-1"><Label htmlFor="med-foto">Link da foto</Label>
            <Input id="med-foto" type="url" placeholder="https://" value={f.foto_url} onChange={(e) => setF({ ...f, foto_url: e.target.value })} /></div>
          <div className="space-y-1 sm:col-span-2"><Label htmlFor="med-desc">Descrição da etapa</Label>
            <Input id="med-desc" value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} /></div>
          <div className="sm:col-span-2"><Button type="submit" disabled={add.isPending}>Registrar medição</Button></div>
        </form>

        <div className="mt-4 space-y-2">
          {sorted.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma medição registrada.</p>}
          {sorted.map((m) => (
            <div key={m.id} className="flex items-start justify-between rounded-md border border-border p-3 text-sm">
              <div>
                <p className="font-medium">{format(parseSafeDate(m.data_medicao), 'dd/MM/yyyy')} — {m.percentual}% • {brl(Number(m.valor_medido))}</p>
                {m.descricao && <p className="text-muted-foreground">{m.descricao}</p>}
                {m.foto_url && <a href={m.foto_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">Ver foto <ExternalLink className="h-3 w-3" /></a>}
              </div>
              <Button variant="ghost" size="icon" aria-label="Excluir medição" onClick={() => del.mutate(m.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MedicoesDialog;
