import { describe, it, expect } from 'vitest';
import { isObraAtrasada, valorAtualizadoObra } from './obras';

describe('obras', () => {
  const hoje = new Date(2026, 5, 10);
  it('atrasada quando passou do prazo e não concluída', () => {
    expect(isObraAtrasada({ situacao: 'em_andamento', data_prevista_termino: '2026-06-01' }, hoje)).toBe(true);
  });
  it('não atrasada quando concluída', () => {
    expect(isObraAtrasada({ situacao: 'concluida', data_prevista_termino: '2026-06-01' }, hoje)).toBe(false);
  });
  it('não atrasada dentro do prazo', () => {
    expect(isObraAtrasada({ situacao: 'em_andamento', data_prevista_termino: '2026-06-30' }, hoje)).toBe(false);
  });
  it('valor atualizado soma aditivos', () => {
    expect(valorAtualizadoObra({ valor_contratado: 1000, valor_aditivos: 250 })).toBe(1250);
  });
});
