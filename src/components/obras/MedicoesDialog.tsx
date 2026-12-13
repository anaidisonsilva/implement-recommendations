import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { parseSafeDate } from '@/lib/safeDate';
import { descricaoMedicaoValida, medicoesNumeradas, resumoMedicoes } from '@/lib/obras';
import { toast } from 'sonner';
import { ObraMedicao, ObraItem, useAddMedicao, useDeleteMedicao } from '@/hooks/useObras';
import MedicaoAnexos from './MedicaoAnexos';
import MedicaoItensForm, { type DraftMedicao } from './MedicaoItensForm';
import MedicaoItensEditor from './MedicaoItensEditor';
import MedicaoItensTable from './MedicaoItensTable';
import { itensDoFormulario, totalMedicaoItens, type ItemMedicao } from '@/lib/medicaoItens';

const brl = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  obraId: string;
  obraObjeto: string;
  medicoes: (ObraMedicao & { obra_medicao_itens?: ItemMedicao[] })[];
  itens: ObraItem[];
}

const estadoInicial = { data_medicao: '', percentual: '', descricao: '', foto_url: '' };

const MedicoesDialog = ({ open, onOpenChange, obraId, obraObjeto, medicoes, itens }: Props) => {
  const add = useAddMedicao();
  const del = useDeleteMedicao();
  const [f, setF] = useState(estadoInicial);
  const [draft, setDraft] = useState<DraftMedicao>({});
  let total = 0;
  try { total = totalMedicaoItens(itensDoFormulario(draft)); } catch { /* show validation on submit */ }
  const numeradas = medicoesNumeradas(medicoes);
  const sorted = [...numeradas].reverse();
  const resumo = resumoMedicoes(medicoes);
  const proxima = numeradas.length + 1;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!descricaoMedicaoValida(f.descricao)) {
      toast.error('Descreva o que foi medido com pelo menos 3 caracteres.');
      return;
    }
    let parsed;
    try { parsed = itensDoFormulario(draft); if (!parsed.length) throw new Error('Informe ao menos um item pago nesta medição.'); } catch(e) { toast.error((e as Error).message); return; }
    try { await add.mutateAsync({
      obra_id: obraId,
      data_medicao: f.data_medicao,
      percentual: Math.min(100, Math.max(0, Math.round(Number(f.percentual || 0)))),
      itens: parsed,
      descricao: f.descricao.trim(),
      foto_url: f.foto_url || null,
    }); } catch { return; }
    setF(estadoInicial);
    setDraft({});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Medições — {obraObjeto}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/30 p-3 text-sm">
          <div><span className="text-muted-foreground">Valor pago (soma): </span><strong>{brl(resumo.valor_pago)}</strong></div>
          <div><span className="text-muted-foreground">Execução física atual: </span><strong>{resumo.percentual_execucao}%</strong></div>
        </div>

        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Badge variant="secondary">Nova: {proxima}ª medição</Badge>
          </div>
          <div className="space-y-1">
            <Label htmlFor="med-data">Data *</Label>
            <Input id="med-data" type="date" required value={f.data_medicao} onChange={(e) => setF({ ...f, data_medicao: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="med-pct">Execução física acumulada (%) *</Label>
            <Input id="med-pct" type="number" min={0} max={100} required value={f.percentual} onChange={(e) => setF({ ...f, percentual: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="med-valor">Valor desta medição (R$)</Label>
            <Input id="med-valor" readOnly value={total.toFixed(2)} />
            <p className="text-xs text-muted-foreground">Calculado pela soma dos itens pagos abaixo.</p>
          </div>
          <div className="space-y-1">
            <Label htmlFor="med-foto">Link da foto</Label>
            <Input id="med-foto" type="url" placeholder="https://" value={f.foto_url} onChange={(e) => setF({ ...f, foto_url: e.target.value })} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="med-desc">O que foi medido? *</Label>
            <Textarea
              id="med-desc"
              required
              minLength={3}
              rows={3}
              placeholder="Ex.: Conclusão da fundação, execução de 20 m de vigas e assentamento de 150 m² de piso."
              value={f.descricao}
              onChange={(e) => setF({ ...f, descricao: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">Descreva os serviços, etapas e quantitativos executados. Este texto aparecerá no portal público.</p>
          </div>
          <div className="sm:col-span-2">
            <MedicaoItensForm itens={itens} draft={draft} onChange={setDraft} disabled={add.isPending} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={add.isPending}>Registrar {proxima}ª medição</Button>
            <p className="mt-2 text-xs text-muted-foreground">Após registrar, anexe o PDF da medição e o relatório fotográfico abaixo.</p>
          </div>
        </form>

        <div className="mt-4 space-y-2">
          {sorted.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma medição registrada.</p>}
          {sorted.map((m) => (
            <div key={m.id} className="flex items-start justify-between gap-3 rounded-md border border-border p-3 text-sm">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{m.numero}ª medição</Badge>
                  <span className="font-medium">{format(parseSafeDate(m.data_medicao), 'dd/MM/yyyy')}</span>
                </div>
                <p><span className="text-muted-foreground">Valor desta medição: </span><strong>{brl(Number(m.valor_medido))}</strong></p>
                <p><span className="text-muted-foreground">Pago acumulado: </span>{brl(m.valor_acumulado)} <span className="text-muted-foreground">• Execução física: </span>{m.percentual}%</p>
                <div className="rounded-md border-l-2 border-primary bg-primary/5 p-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">O que foi medido</p>
                  <p className="mt-1 whitespace-pre-wrap">{m.descricao || 'Descrição não informada.'}</p>
                </div>
                {m.foto_url && <a href={m.foto_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">Ver foto <ExternalLink className="h-3 w-3" /></a>}
                <MedicaoAnexos medicao={m} numero={m.numero} editar />
                <MedicaoItensTable itens={itens} linhas={m.obra_medicao_itens ?? []} />
                <MedicaoItensEditor key={`${m.id}-${JSON.stringify(m.obra_medicao_itens)}`} obraId={obraId} medicaoId={m.id} itens={itens} linhas={m.obra_medicao_itens ?? []} />
              </div>
              <Button variant="ghost" size="icon" aria-label={`Excluir ${m.numero}ª medição`} disabled={del.isPending} onClick={() => del.mutate(m.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MedicoesDialog;
