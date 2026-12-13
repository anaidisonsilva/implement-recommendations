import { describe, expect, it } from 'vitest';
import { executarItensDasMedicoes, itensDoFormulario, totalMedicaoItens } from './medicaoItens';
import type { ObraItem } from '@/hooks/useObras';
const item = { id: 'i1', quantidade_executada: null, valor_unitario_pago: null, valor_total_pago: null } as ObraItem;
describe('execução com base nas medições pagas', () => {
  it('soma quantidades parciais e valores pagos, calculando preço médio ponderado', () => {
    const result = executarItensDasMedicoes([item], [
      { obra_medicao_itens: [{ item_id: 'i1', quantidade: 2, preco_pago: 10, total_pago: 20 }] },
      { obra_medicao_itens: [{ item_id: 'i1', quantidade: 3, preco_pago: 20, total_pago: 60 }] },
    ])[0];
    expect(result.quantidade_executada).toBe(5);
    expect(result.valor_total_pago).toBe(80);
    expect(result.valor_unitario_pago).toBe(16);
  });
  it('não duplica o legado manual ao usar medições e recalcula após exclusão', () => {
    const legacy = { ...item, quantidade_executada: 10, valor_unitario_pago: 10, valor_total_pago: 100 };
    expect(executarItensDasMedicoes([legacy], [{ obra_medicao_itens: [{ item_id: 'i1', quantidade: 2, preco_pago: 10, total_pago: 20 }] }])[0].valor_total_pago).toBe(20);
    expect(executarItensDasMedicoes([item], [])[0].valor_total_pago).toBeNull();
    expect(executarItensDasMedicoes([legacy], [])[0].valor_total_pago).toBe(100);
  });
  it('soma totais arredondados por linha e não arredonda o preço médio antes da soma', () => {
    expect(totalMedicaoItens([{ quantidade: 1.5, preco_pago: 10.25 }, { quantidade: 2, preco_pago: 10 }])).toBe(35.38);
  });
  it('ignora itens vazios e exige quantidade e preço efetivamente pagos', () => {
    expect(itensDoFormulario({ i1: { q: '', p: '' } })).toEqual([]);
    expect(itensDoFormulario({ i1: { q: '2,5', p: '10' } })[0].quantidade).toBe(2.5);
    expect(() => itensDoFormulario({ i1: { q: '2', p: '' } })).toThrow();
    expect(() => itensDoFormulario({ i1: { q: '-1', p: '10' } })).toThrow();
  });
});