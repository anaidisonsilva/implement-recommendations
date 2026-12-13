import { describe, expect, it } from 'vitest';
import { descricaoMedicaoValida, medicoesNumeradas, menuObrasPublicoVisivel, resumoMedicoes, periodoObras } from './obras';

describe('período público de obras', () => {
  const hoje = new Date(2026, 5, 19);
  it('usa o ano selecionado completo em anos anteriores', () => {
    expect(periodoObras('2025', [], hoje)).toBe('janeiro de 2025 a dezembro de 2025');
  });
  it('encerra o período no mês corrente para o ano atual', () => {
    expect(periodoObras('2026', [], hoje)).toBe('janeiro de 2026 a junho de 2026');
  });
  it('usa o período dos registros quando selecionados todos os anos', () => {
    expect(periodoObras('todos', [{ created_at: '2022-01-01' }], hoje)).toBe('janeiro de 2022 a junho de 2026');
  });
});

describe('visibilidade do menu público de Obras', () => {
  it('mostra o menu por padrão e oculta somente quando a prefeitura desativa a opção', () => {
    expect(menuObrasPublicoVisivel({ mostrar_obras_publico: true })).toBe(true);
    expect(menuObrasPublicoVisivel({ mostrar_obras_publico: null })).toBe(true);
    expect(menuObrasPublicoVisivel({})).toBe(true);
    expect(menuObrasPublicoVisivel({ mostrar_obras_publico: false })).toBe(false);
  });
});

const medicoes = [
  { id: '2', data_medicao: '2026-02-10', percentual: 40, valor_medido: 3000, created_at: '2026-02-10T12:00:00Z' },
  { id: '1', data_medicao: '2026-01-10', percentual: 20, valor_medido: 2000, created_at: '2026-01-10T12:00:00Z' },
  { id: '3', data_medicao: '2026-03-10', percentual: 65, valor_medido: 1500.5, created_at: '2026-03-10T12:00:00Z' },
];

describe('medições da obra', () => {
  it('exige descrição do que foi medido sem aceitar somente espaços', () => {
    expect(descricaoMedicaoValida('   ')).toBe(false);
    expect(descricaoMedicaoValida('\n\t ')).toBe(false);
    expect(descricaoMedicaoValida(' ab ')).toBe(false);
    expect(descricaoMedicaoValida(' Fundação executada ')).toBe(true);
  });
  it('numera em ordem cronológica e acumula os valores parciais', () => {
    const numeradas = medicoesNumeradas(medicoes);
    expect(numeradas.map((m) => m.numero)).toEqual([1, 2, 3]);
    expect(numeradas.map((m) => m.valor_acumulado)).toEqual([2000, 5000, 6500.5]);
  });

  it('soma todas as medições no valor pago e usa o percentual da mais recente', () => {
    expect(resumoMedicoes(medicoes)).toEqual({ valor_pago: 6500.5, percentual_execucao: 65 });
    expect(resumoMedicoes(medicoes.slice(0, 2))).toEqual({ valor_pago: 5000, percentual_execucao: 40 });
    expect(resumoMedicoes([])).toEqual({ valor_pago: 0, percentual_execucao: 0 });
  });
});
