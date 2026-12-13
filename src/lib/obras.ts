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

/** O menu público de Obras fica visível por padrão e só é ocultado pela opção da prefeitura. */
export const menuObrasPublicoVisivel = (prefeitura: { mostrar_obras_publico?: boolean | null }) =>
  prefeitura.mostrar_obras_publico !== false;
