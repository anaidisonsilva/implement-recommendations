import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAddMedicao, type ObraItem } from '@/hooks/useObras';
import { itensDoFormulario, type ItemMedicao } from '@/lib/medicaoItens';
import MedicaoItensForm, { type DraftMedicao } from './MedicaoItensForm';
export default function MedicaoItensEditor({ obraId, medicaoId, itens, linhas }: { obraId: string; medicaoId: string; itens: ObraItem[]; linhas: ItemMedicao[] }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DraftMedicao>({});
  const save = useAddMedicao();
  return <div className="space-y-2">
    <Button type="button" variant="outline" onClick={() => { setDraft(Object.fromEntries(linhas.map((l) => [l.item_id, { q: String(l.quantidade), p: String(l.preco_pago) }]))); setOpen(!open); }}>Detalhar itens desta medição</Button>
    {open && <><MedicaoItensForm itens={itens} draft={draft} onChange={setDraft} disabled={save.isPending} /><p className="text-xs text-muted-foreground">A soma deve coincidir com o valor já registrado desta medição. Nenhum valor antigo será deduzido automaticamente.</p><Button type="button" disabled={save.isPending} onClick={async () => {
      let parsed;
      try { parsed = itensDoFormulario(draft); if (!parsed.length) throw new Error('Informe ao menos um item.'); } catch(e) { toast.error((e as Error).message); return; }
      try { await save.mutateAsync({ obra_id: obraId, medicao_id: medicaoId, itens: parsed }); setOpen(false); } catch { /* mutation reports server errors */ }
    }}>Salvar itens da medição</Button></>}
  </div>;
}