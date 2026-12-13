import { Input } from '@/components/ui/input';
import type { ObraItem } from '@/hooks/useObras';
export type DraftMedicao = Record<string, { q: string; p: string }>;
export default function MedicaoItensForm({ itens, draft, onChange, disabled }: { itens: ObraItem[]; draft: DraftMedicao; onChange: (d: DraftMedicao) => void; disabled?: boolean }) {
  return <div className="space-y-2">
    <p className="text-sm text-muted-foreground">Informe somente as quantidades e preços já pagos nesta medição, não os acumulados. Deixe os demais itens em branco.</p>
    <div className="max-h-72 overflow-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-2">Item / Unidade</th><th className="p-2">Quantidade neste período</th><th className="p-2">Preço unitário pago (R$)</th></tr></thead><tbody>
      {[...itens].sort((a,b) => a.numero_item-b.numero_item).map((i) => {
        const v = draft[i.id] ?? { q: '', p: '' };
        return <tr key={i.id} className="border-t border-border"><td className="p-2">{i.numero_item} — {i.descricao} ({i.unidade || '-'})</td><td className="p-2"><Input aria-label={`Quantidade da medição do item ${i.numero_item}`} inputMode="decimal" disabled={disabled} value={v.q} onChange={(e) => onChange({ ...draft, [i.id]: { ...v, q: e.target.value } })} /></td><td className="p-2"><Input aria-label={`Preço pago na medição do item ${i.numero_item}`} inputMode="decimal" disabled={disabled} value={v.p} onChange={(e) => onChange({ ...draft, [i.id]: { ...v, p: e.target.value } })} /></td></tr>;
      })}
    </tbody></table></div>
    {!itens.length && <p className="text-sm">Cadastre ou importe os itens da obra antes de registrar a medição.</p>}
  </div>;
}