import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ObraItem } from '@/hooks/useObras';
import { csvExecucaoObra } from '@/lib/obraExecucao';
import { Download } from 'lucide-react';

const brl = (n: number | null) => n == null ? 'Não informado' : n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const ObraExecucaoTable = ({ itens, obraId }: { itens: ObraItem[]; obraId: string }) => {
  const [params, setParams] = useSearchParams();
  const q = params.get('item') || '';
  const filtered = useMemo(() => [...itens].sort((a, b) => a.numero_item - b.numero_item).filter((i) => `${i.numero_item} ${i.descricao} ${i.unidade || ''}`.toLowerCase().includes(q.toLowerCase())), [itens, q]);
  const exportar = () => {
    const url = URL.createObjectURL(new Blob([csvExecucaoObra(filtered)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `execucao-itens-obra-${obraId}.csv`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  return <section className="space-y-3 rounded-lg border border-border p-4">
    <h3 className="font-semibold">Quantitativos executados e preços efetivamente pagos</h3>
    <p className="text-sm text-muted-foreground">Dados acumulados por item, informados pela prefeitura. Valores contratados não representam execução ou pagamento efetivo.</p>
    <div className="flex flex-wrap gap-2">
      <Input aria-label="Buscar item executado" placeholder="Buscar item, descrição ou unidade" className="max-w-md" value={q} onChange={(e) => setParams((prev) => { const next = new URLSearchParams(prev); if (e.target.value) next.set('item', e.target.value); else next.delete('item'); return next; }, { replace: true })} />
      <Button variant="outline" onClick={exportar} disabled={!filtered.length}><Download className="mr-2 h-4 w-4" />Exportar execução CSV</Button>
    </div>
    {!itens.length ? <p className="text-sm text-muted-foreground">Os itens executados e os preços efetivamente pagos desta obra ainda não foram informados.</p> : <>
      {itens.some((i) => i.quantidade_executada == null || i.valor_unitario_pago == null) && <p className="text-sm text-muted-foreground">Há itens com execução ou preço pago ainda não informados. Campos em branco não significam ausência de execução.</p>}
      <div className="overflow-x-auto"><table className="w-full text-left text-sm">
        <caption className="sr-only">Execução efetiva por item da obra</caption>
        <thead><tr className="border-b border-border"><th className="p-2">Item</th><th className="p-2">Descrição</th><th className="p-2">Unidade</th><th className="p-2 text-right">Quantidade executada</th><th className="p-2 text-right">Valor unitário pago</th><th className="p-2 text-right">Valor total pago</th></tr></thead>
        <tbody>{filtered.map((i) => <tr key={i.id} className="border-b border-border/50"><td className="p-2">{i.numero_item}</td><td className="p-2">{i.descricao}</td><td className="p-2">{i.unidade || 'Não informado'}</td><td className="p-2 text-right">{i.quantidade_executada == null ? 'Não informado' : Number(i.quantidade_executada).toLocaleString('pt-BR')}</td><td className="whitespace-nowrap p-2 text-right">{brl(i.valor_unitario_pago)}</td><td className="whitespace-nowrap p-2 text-right">{brl(i.valor_total_pago)}</td></tr>)}</tbody>
      </table></div>
      {!filtered.length && <p className="text-sm text-muted-foreground">Nenhum item encontrado para a busca.</p>}
    </>}
  </section>;
};
export default ObraExecucaoTable;