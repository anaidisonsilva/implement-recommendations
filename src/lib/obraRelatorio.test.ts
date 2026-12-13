import { describe, expect, it } from 'vitest';
import { csvRelatorioObra, type ObraRelatorio } from './obraRelatorio';

const obra: ObraRelatorio = {
  id: 'obra-1', objeto: 'Construção da escola', prefeitura_id: 'prefeitura-1', situacao: 'em_andamento',
  descricao: 'Obra completa', cnpj_contratada: '06583952629', empresa_contratada: 'Fornecedor',
  numero_contrato: '123/2026', numero_processo_licitatorio: '456/2026', modalidade_licitacao: 'Concorrência',
  fonte_recurso: 'Federal', emenda_id: 'emenda-1', fiscal_responsavel: 'Fiscal da obra',
  latitude: null, longitude: null, localizacao: 'Centro', motivo_paralisacao: null,
  data_inicio: '2026-06-19', data_prevista_termino: '2026-12-31', data_conclusao: null,
  created_at: '2026-06-19T12:00:00Z', updated_at: '2026-12-13T12:00:00Z', created_by: null,
  valor_contratado: 1000, valor_aditivos: 100, valor_pago: 300, percentual_execucao: 30,
  emendas: { numero: '14080004', nome_parlamentar: 'Parlamentar', esfera: 'Federal' },
  obra_itens: [1, 2].map((n) => ({ id: `item-${n}`, obra_id: 'obra-1', numero_item: n,
    codigo: `COD-${n}`, lote: '1', descricao: n === 1 ? 'Piso executado' : '=Item sem execução',
    unidade: 'm²', quantidade: 10, valor_unitario_estimado: 110, valor_unitario_contratado: 100,
    quantidade_executada: n === 1 ? 3 : null, valor_unitario_pago: n === 1 ? 100 : null,
    valor_total_pago: n === 1 ? 300 : null, created_at: '2026-06-19T12:00:00Z' })),
  obra_medicoes: [{ id: 'medicao-1', obra_id: 'obra-1', created_by: null,
    created_at: '2026-06-19T12:00:00Z', data_medicao: '2026-06-19', descricao: 'Piso medido',
    valor_medido: 300, percentual: 30, foto_url: 'https://example.com/foto',
    medicao_pdf_url: 'https://example.com/medicao.pdf', relatorio_fotografico_pdf_url: 'https://example.com/fotos.pdf' }],
};

describe('relatório completo da obra', () => {
  it('inclui dados gerais, contrato, valores, todos os itens e medições com anexos', () => {
    const csv = csvRelatorioObra(obra, 'Prefeitura de teste');
    for (const value of ['Prefeitura de teste', 'Construção da escola', '123/2026', '456/2026', '14080004',
      '19/06/2026', 'Valor atualizado (R$)";"1100', 'Piso executado', 'Item sem execução',
      'Quantidade contratada', 'Quantidade executada', 'Valor unitário pago (R$)',
      '1ª medição', 'Piso medido', 'https://example.com/medicao.pdf', 'https://example.com/fotos.pdf']) {
      expect(csv).toContain(value);
    }
    expect(csv).not.toContain('06583952629');
    expect(csv).toContain('CPF: ***.839.526-**');
    expect(csv).toContain("'=Item sem execução");
  });
  it('permite relatório da obra mesmo sem itens ou medições e não transforma ausências em zero', () => {
    const csv = csvRelatorioObra({ ...obra, obra_itens: [], obra_medicoes: [] }, 'Prefeitura de teste');
    expect(csv).toContain('Construção da escola');
    expect(csv).toContain('Nenhum item cadastrado para esta obra.');
    expect(csv).toContain('Nenhuma medição publicada.');
    expect(csv).toContain('Conclusão";"Não informado');
  });
  it('inclui quantidade, preço e total de cada item em cada medição no relatório completo', () => {
    const csv = csvRelatorioObra({ ...obra, obra_medicoes: [{ ...obra.obra_medicoes[0], obra_medicao_itens: [{ item_id: 'item-1', quantidade: 3, preco_pago: 100, total_pago: 300 }] }] }, 'Prefeitura de teste');
    expect(csv).toContain('ITENS PAGOS POR MEDIÇÃO');
    expect(csv).toContain('"1ª medição";"1";"Piso executado";"m²";"3";"100";"300"');
  });
});