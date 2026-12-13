import { format } from 'date-fns';
import type { Obra, ObraItem, ObraMedicao } from '@/hooks/useObras';
import { formatDocumentoFornecedor } from './documento';
import { medicoesNumeradas, SITUACAO_OBRA_LABEL, valorAtualizadoObra } from './obras';
import { parseSafeDate } from './safeDate';
import type { MedicaoComItens } from './medicaoItens';

export type ObraRelatorio = Obra & {
  obra_itens: ObraItem[];
  obra_medicoes: (ObraMedicao & MedicaoComItens)[];
  emendas?: { numero: string | null; nome_parlamentar: string | null; esfera: string | null } | null;
};

const numero = (n: number | null | undefined) => n == null ? null : n.toLocaleString('pt-BR', { useGrouping: false, maximumFractionDigits: 10 });
const data = (d: string | null | undefined) => d ? format(parseSafeDate(d), 'dd/MM/yyyy') : null;
const cell = (v: unknown) => {
  const text = String(v == null || v === '' ? 'Não informado' : v);
  return `"${(/^[\s]*[=+@\-\t\r]/.test(text) ? "'" + text : text).replace(/"/g, '""')}"`;
};
const total = (q: number, p: number | null) => p == null ? null : Math.round((q * p + Number.EPSILON) * 100) / 100;

/** Export the complete public work, never the filtered subset of its items. */
export const csvRelatorioObra = (o: ObraRelatorio, prefeitura: string) => {
  const rows: unknown[][] = [
    ['RELATÓRIO COMPLETO DA OBRA'],
    ['DADOS GERAIS'], ['Campo', 'Informação'],
    ['Prefeitura', prefeitura], ['Identificação da obra', o.id], ['Objeto', o.objeto], ['Descrição', o.descricao],
    ['Situação', SITUACAO_OBRA_LABEL[o.situacao]], ['Motivo da paralisação', o.motivo_paralisacao],
    ['Localização', o.localizacao], ['Latitude', numero(o.latitude)], ['Longitude', numero(o.longitude)],
    ['Empresa contratada', o.empresa_contratada], ['CNPJ ou CPF', formatDocumentoFornecedor(o.cnpj_contratada)],
    ['Contrato', o.numero_contrato], ['Modalidade de licitação', o.modalidade_licitacao], ['Processo licitatório', o.numero_processo_licitatorio],
    ['Fonte do recurso', o.fonte_recurso], ['Emenda vinculada', o.emendas?.numero],
    ['Parlamentar', o.emendas?.nome_parlamentar], ['Esfera', o.emendas?.esfera], ['Fiscal responsável', o.fiscal_responsavel],
    ['Início', data(o.data_inicio)], ['Término previsto', data(o.data_prevista_termino)], ['Conclusão', data(o.data_conclusao)],
    ['Cadastro', data(o.created_at)], ['Atualizado em', data(o.updated_at)],
    [], ['VALORES E EXECUÇÃO'], ['Campo', 'Valor'],
    ['Valor contratado (R$)', numero(o.valor_contratado)], ['Aditivos (R$)', numero(o.valor_aditivos)],
    ['Valor atualizado (R$)', numero(valorAtualizadoObra(o))], ['Valor pago (R$)', numero(o.valor_pago)], ['Execução física (%)', numero(o.percentual_execucao)],
    [], ['ITENS DA OBRA — CONTRATO E EXECUÇÃO EFETIVA'],
    ['Item', 'Código', 'Lote', 'Descrição', 'Unidade', 'Quantidade contratada', 'Valor unitário estimado (R$)', 'Total estimado (R$)', 'Valor unitário contratado (R$)', 'Total contratado (R$)', 'Quantidade executada', 'Valor unitário pago (R$)', 'Valor total pago (R$)'],
    ...[...o.obra_itens].sort((a, b) => a.numero_item - b.numero_item).map((i) => [
      i.numero_item, i.codigo, i.lote, i.descricao, i.unidade, numero(i.quantidade), numero(i.valor_unitario_estimado),
      numero(total(i.quantidade, i.valor_unitario_estimado)), numero(i.valor_unitario_contratado), numero(total(i.quantidade, i.valor_unitario_contratado)),
      numero(i.quantidade_executada), numero(i.valor_unitario_pago), numero(i.valor_total_pago),
    ]),
    ...(!o.obra_itens.length ? [['Nenhum item cadastrado para esta obra.']] : []),
    [], ['MEDIÇÕES E ANEXOS'],
    ['Medição', 'Data', 'O que foi medido', 'Valor da medição (R$)', 'Pago acumulado (R$)', 'Execução física acumulada (%)', 'Foto', 'PDF da medição', 'PDF do relatório fotográfico'],
    ...medicoesNumeradas(o.obra_medicoes).map((m) => [
      `${m.numero}ª medição`, data(m.data_medicao), m.descricao, numero(m.valor_medido), numero(m.valor_acumulado), numero(m.percentual),
      m.foto_url, m.medicao_pdf_url, m.relatorio_fotografico_pdf_url,
    ]),
    ...(!o.obra_medicoes.length ? [['Nenhuma medição publicada.']] : []),
    [], ['ITENS PAGOS POR MEDIÇÃO'], ['Medição', 'Item', 'Descrição', 'Unidade', 'Quantidade neste período', 'Preço unitário pago (R$)', 'Total pago (R$)'],
    ...medicoesNumeradas(o.obra_medicoes).flatMap((m) => (m.obra_medicao_itens ?? []).map((l) => {
      const i = o.obra_itens.find((i) => i.id === l.item_id);
      return [`${m.numero}ª medição`, i?.numero_item, i?.descricao, i?.unidade, numero(l.quantidade), numero(l.preco_pago), numero(l.total_pago)];
    })),
    ...(o.obra_medicoes.some((m) => !m.obra_medicao_itens?.length) ? [['Há medições sem detalhamento dos itens; os totais calculados incluem somente os itens detalhados.']] : []),
    [], ['Observação', 'Campos não informados não representam execução ou pagamento zero. Os anexos são disponibilizados por links.'],
  ];
  return '\ufeff' + rows.map((r) => r.map(cell).join(';')).join('\r\n');
};