import { parseISO, differenceInCalendarDays } from 'date-fns';

export type SituacaoObra = 'nao_iniciada' | 'em_andamento' | 'paralisada' | 'concluida' | 'cancelada';

export const SITUACAO_OBRA_LABEL: Record<SituacaoObra, string> = {
  nao_iniciada: 'Não iniciada',
  em_andamento: 'Em andamento',
  paralisada: 'Paralisada',
  concluida: 'Concluída',
  cancelada: 'Cancelada',
};

export const SITUACAO_OBRA_CLASS: Record<SituacaoObra, string> = {
  nao_iniciada: 'bg-muted text-muted-foreground',
  em_andamento: 'bg-primary/10 text-primary',
  paralisada: 'bg-destructive/10 text-destructive',
  concluida: 'bg-accent text-accent-foreground',
  cancelada: 'bg-muted text-muted-foreground line-through',
};

/** Valor atualizado do contrato = contratado + aditivos. */
export const valorAtualizadoObra = (o: { valor_contratado: number | string; valor_aditivos?: number | string | null }) =>
  Number(o.valor_contratado || 0) + Number(o.valor_aditivos || 0);

/** Obra atrasada: não concluída/cancelada e a data prevista de término já passou. */
export const isObraAtrasada = (
  o: { situacao: SituacaoObra; data_prevista_termino?: string | null },
  hoje: Date = new Date(),
) => {
  if (!o.data_prevista_termino) return false;
  if (o.situacao === 'concluida' || o.situacao === 'cancelada') return false;
  return differenceInCalendarDays(hoje, parseISO(o.data_prevista_termino)) > 0;
};

/** Ano da obra: ano de início; sem início, ano de cadastro. */
export const anoObra = (o: { data_inicio?: string | null; created_at: string }) =>
  Number(String(o.data_inicio || o.created_at).substring(0, 4));

/** Período do filtro: anos passados completos; ano corrente até o mês atual. */
export const periodoObras = (ano: string, obras: { data_inicio?: string | null; created_at: string }[], hoje = new Date()) => {
  const atual = hoje.getFullYear();
  const inicio = ano === 'todos' ? Math.min(atual, ...obras.map(anoObra)) : Number(ano);
  const fim = ano === 'todos' ? Math.max(atual, ...obras.map(anoObra)) : Number(ano);
  const mes = fim === atual ? hoje.toLocaleString('pt-BR', { month: 'long' }) : 'dezembro';
  return `janeiro de ${inicio} a ${mes} de ${fim}`;
};

/** O menu público de Obras fica visível por padrão e só é ocultado pela opção da prefeitura. */
export const menuObrasPublicoVisivel = (prefeitura: { mostrar_obras_publico?: boolean | null }) =>
  prefeitura.mostrar_obras_publico !== false;

export type MedicaoObraResumo = {
  id: string;
  data_medicao: string;
  percentual: number;
  valor_medido: number | string;
  created_at: string;
};

/** Descrição obrigatória sem contar espaços nas extremidades. */
export const descricaoMedicaoValida = (descricao: string) => descricao.trim().length >= 3;

/**
 * Medições em ordem cronológica, com numeração automática e pago acumulado.
 * O valor informado em cada medição é parcial; o percentual é acumulado.
 */
export const medicoesNumeradas = <T extends MedicaoObraResumo>(medicoes: T[]) => {
  let valorAcumulado = 0;
  return [...medicoes]
    .sort((a, b) => a.data_medicao.localeCompare(b.data_medicao) || a.created_at.localeCompare(b.created_at))
    .map((medicao, index) => {
      valorAcumulado += Number(medicao.valor_medido || 0);
      return { ...medicao, numero: index + 1, valor_acumulado: valorAcumulado };
    });
};

/** Totais da obra: soma das medições parciais e percentual da mais recente. */
export const resumoMedicoes = (medicoes: MedicaoObraResumo[]) => {
  const ordenadas = medicoesNumeradas(medicoes);
  const ultima = ordenadas.at(-1);
  return {
    valor_pago: ultima?.valor_acumulado ?? 0,
    percentual_execucao: ultima?.percentual ?? 0,
  };
};
