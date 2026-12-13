import { describe, expect, it } from 'vitest';
import { csvExecucaoObra, numeroExecucao, totalPagoItem } from './obraExecucao';

describe('execução efetiva dos itens', () => {
  it('calcula total pago pela quantidade executada vezes preço pago com duas casas', () => {
    expect(totalPagoItem(23, 100.5)).toBe(2311.5);
    expect(totalPagoItem(1.5, 10.25)).toBe(15.38);
  });
  it('não confunde dados ausentes com execução zero', () => {
    expect(totalPagoItem(null, 100)).toBeNull();
    expect(totalPagoItem(10, null)).toBeNull();
    expect(totalPagoItem(0, 100)).toBe(0);
    expect(numeroExecucao('')).toBeNull();
  });
  it('aceita decimais brasileiros e recusa valores inválidos', () => {
    expect(numeroExecucao('2,5')).toBe(2.5);
    expect(() => numeroExecucao('-1')).toThrow();
    expect(() => numeroExecucao('abc')).toThrow();
  });
  it('exporta os campos exigidos e protege fórmulas em planilhas', () => {
    const csv = csvExecucaoObra([{ numero_item: 1, descricao: '=1+1', unidade: 'm²', quantidade_executada: 23, valor_unitario_pago: 100.5, valor_total_pago: 2311.5 }]);
    expect(csv).toContain('Quantidade executada');
    expect(csv).toContain('Valor unitário pago (R$)');
    expect(csv).toContain("'=");
    expect(csv).toContain('2311,5');
  });
});