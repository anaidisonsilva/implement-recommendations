import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAddObraItem, useSaveExecucaoItens, type ObraItem } from '@/hooks/useObras';
import { numeroExecucao, totalPagoItem } from '@/lib/obraExecucao';
import { toast } from 'sonner';

const ObraExecucaoDialog = ({ obraId, objeto, itens, onClose }: { obraId: string; objeto: string; itens: ObraItem[]; onClose: () => void }) => {
  const save = useSaveExecucaoItens();
  const add = useAddObraItem();
  const [draft, setDraft] = useState<Record<string, { q: string; p: string }>>({});
  const [descricao, setDescricao] = useState('');
  const [unidade, setUnidade] = useState('');
  const values = (i: ObraItem) => draft[i.id] || { q: i.quantidade_executada == null ? '' : String(i.quantidade_executada), p: i.valor_unitario_pago == null ? '' : String(i.valor_unitario_pago) };
  const salvar = async () => {
    try {
      await save.mutateAsync({ obraId, itens: itens.filter((i) => !(i as ObraItem & { origem_medicoes?: boolean }).origem_medicoes).map((i) => ({ id: i.id, quantidade_executada: numeroExecucao(values(i).q), valor_unitario_pago: numeroExecucao(values(i).p) })) });
      onClose();
    } catch (e) { if (!(save.isError)) toast.error(e instanceof Error ? e.message : 'Não foi possível salvar.'); }
  };
  return <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}><DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
    <DialogHeader><DialogTitle>Execução dos itens — {objeto}</DialogTitle></DialogHeader>
    <p className="text-sm text-muted-foreground">Informe a quantidade executada acumulada e o preço unitário efetivamente pago (médio, se houver variação). Não copie os valores do contrato sem conferir. O total por item é quantidade × preço pago; não altera o valor das medições.</p>
    <p className="text-sm text-muted-foreground">Itens calculados pelas medições devem ser alterados em Medições → Detalhar itens desta medição. Após a conclusão do contrato, publique em até 45 dias úteis, conforme o critério 10.3.</p>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-2">Item / Descrição</th><th className="p-2">Unidade</th><th className="p-2">Quantidade executada</th><th className="p-2">Valor unitário pago (R$)</th><th className="p-2">Total pago</th></tr></thead>
      <tbody>{[...itens].sort((a, b) => a.numero_item - b.numero_item).map((i) => {
        const v = values(i);
        const automatico = !!(i as ObraItem & { origem_medicoes?: boolean }).origem_medicoes;
        let total: number | null = null;
        try { total = automatico ? i.valor_total_pago : totalPagoItem(numeroExecucao(v.q), numeroExecucao(v.p)); } catch { /* Salvar informa valores inválidos. */ }
        return <tr key={i.id} className="border-t border-border"><td className="p-2">{i.numero_item} — {i.descricao}</td><td className="p-2">{i.unidade || '-'}</td><td className="p-2"><Input aria-label={`Quantidade executada do item ${i.numero_item}`} inputMode="decimal" value={v.q} disabled={save.isPending || !!(i as ObraItem & { origem_medicoes?: boolean }).origem_medicoes} onChange={(e) => setDraft((d) => ({ ...d, [i.id]: { ...v, q: e.target.value } }))} /></td><td className="p-2"><Input aria-label={`Preço pago do item ${i.numero_item}`} inputMode="decimal" value={v.p} disabled={save.isPending || !!(i as ObraItem & { origem_medicoes?: boolean }).origem_medicoes} onChange={(e) => setDraft((d) => ({ ...d, [i.id]: { ...v, p: e.target.value } }))} /></td><td className="whitespace-nowrap p-2">{total == null ? 'Não informado' : total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td></tr>;
      })}</tbody></table></div>
    {!itens.length && <p>Nenhum item cadastrado. Adicione os itens abaixo ou importe os arquivos no cadastro da obra.</p>}
    <form className="grid gap-2 rounded-md border border-border p-3 sm:grid-cols-3" onSubmit={async (e) => {
      e.preventDefault();
      if (!descricao.trim() || !unidade.trim()) return;
      try { await add.mutateAsync({ obra_id: obraId, numero_item: Math.max(0, ...itens.map((i) => i.numero_item)) + 1, descricao: descricao.trim(), unidade: unidade.trim() }); setDescricao(''); setUnidade(''); } catch { /* A mutation informa a falha. */ }
    }}>
      <div><Label htmlFor="exec-descricao">Descrição do novo item</Label><Input id="exec-descricao" required value={descricao} onChange={(e) => setDescricao(e.target.value)} /></div>
      <div><Label htmlFor="exec-unidade">Unidade do novo item</Label><Input id="exec-unidade" required placeholder="m², m³, un..." value={unidade} onChange={(e) => setUnidade(e.target.value)} /></div>
      <Button className="self-end" type="submit" disabled={add.isPending || save.isPending}>Adicionar item manual</Button>
    </form>
    <Button onClick={salvar} disabled={!itens.length || save.isPending || add.isPending}>Salvar execução dos itens</Button>
  </DialogContent></Dialog>;
};
export default ObraExecucaoDialog;