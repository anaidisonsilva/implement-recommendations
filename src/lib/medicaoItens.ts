import { numeroExecucao, totalPagoItem } from './obraExecucao';
import type { ObraItem } from '@/hooks/useObras';

export type ItemMedicao = { item_id: string; quantidade: number; preco_pago: number; total_pago: number };
export type MedicaoComItens = { obra_medicao_itens?: ItemMedicao[] };
export const itensDoFormulario = (draft: Record<string, { q: string; p: string }>) => Object.entries(draft).flatMap(([item_id, v]) => {
  if (!v.q.trim() && !v.p.trim()) return [];
  const quantidade = numeroExecucao(v.q), preco_pago = numeroExecucao(v.p);
  if (quantidade == null || quantidade <= 0 || preco_pago == null) throw new Error('Informe quantidade maior que zero e preço pago para cada item selecionado.');
  return [{ item_id, quantidade, preco_pago }];
});
export const totalMedicaoItens = (itens: { quantidade: number; preco_pago: number }[]) =>
  Math.round(itens.reduce((sum, i) => sum + totalPagoItem(i.quantidade, i.preco_pago), 0) * 100) / 100;

/** Measurement detail is authoritative; legacy manual values remain only for items without detail. */
export const executarItensDasMedicoes = (itens: ObraItem[], medicoes: MedicaoComItens[]) => itens.map((i) => {
  const linhas = medicoes.flatMap((m) => m.obra_medicao_itens ?? []).filter((l) => l.item_id === i.id);
  if (!linhas.length) return { ...i, origem_medicoes: false };
  const quantidade = linhas.reduce((s, l) => s + Number(l.quantidade), 0);
  const total = Math.round(linhas.reduce((s, l) => s + Number(l.total_pago), 0) * 100) / 100;
  return { ...i, origem_medicoes: true, quantidade_executada: quantidade, valor_unitario_pago: total / quantidade, valor_total_pago: total };
});