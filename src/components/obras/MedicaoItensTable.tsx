import type { ObraItem } from '@/hooks/useObras';
import type { ItemMedicao } from '@/lib/medicaoItens';
export default function MedicaoItensTable({ linhas, itens }: { linhas: ItemMedicao[]; itens: ObraItem[] }) {
  if (!linhas.length) return <p className="text-xs text-muted-foreground">Itens desta medição ainda não detalhados; não é possível identificar as quantidades e os preços por item pelo valor global.</p>;
  const brl = (n: number) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  return <div className="overflow-x-auto"><table className="w-full text-left text-xs"><caption className="text-left font-semibold">Itens pagos nesta medição</caption><thead><tr><th className="p-2">Item</th><th className="p-2">Unidade</th><th className="p-2">Quantidade</th><th className="p-2">Preço unitário pago</th><th className="p-2">Total pago</th></tr></thead><tbody>{linhas.map((l) => {
    const i = itens.find((i) => i.id === l.item_id);
    return <tr key={l.item_id} className="border-t border-border"><td className="p-2">{i?.numero_item} — {i?.descricao}</td><td className="p-2">{i?.unidade || '-'}</td><td className="p-2">{Number(l.quantidade).toLocaleString('pt-BR')}</td><td className="p-2">{brl(l.preco_pago)}</td><td className="p-2">{brl(l.total_pago)}</td></tr>;
  })}</tbody></table></div>;
}