import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ExternalLink, MapPin } from 'lucide-react';
import { formatDocumentoFornecedor } from '@/lib/documento';
import type { ObraMedicao } from '@/hooks/useObras';
import { medicoesNumeradas, SITUACAO_OBRA_CLASS, SITUACAO_OBRA_LABEL, SituacaoObra, isObraAtrasada, valorAtualizadoObra } from '@/lib/obras';
import { parseSafeDate } from '@/lib/safeDate';
import { cn } from '@/lib/utils';
import MedicaoAnexos from './MedicaoAnexos';
import ObraExecucaoTable from './ObraExecucaoTable';
import MedicaoItensTable from './MedicaoItensTable';
import type { ItemMedicao } from '@/lib/medicaoItens';

const brl = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
const dt = (d?: string | null) => (d ? format(parseSafeDate(d), 'dd/MM/yyyy') : '-');

const ObraPublicCard = ({ obra: o, slug }: { obra: any; slug?: string }) => {
  const medicoes = [...medicoesNumeradas((o.obra_medicoes ?? []) as (ObraMedicao & { obra_medicao_itens?: ItemMedicao[] })[])].reverse();

  return (
    <article className="rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-lg font-semibold">{o.objeto}</h2>
        <div className="flex gap-1">
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', SITUACAO_OBRA_CLASS[o.situacao as SituacaoObra])}>{SITUACAO_OBRA_LABEL[o.situacao as SituacaoObra]}</span>
          {isObraAtrasada(o) && <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">Atrasada</span>}
        </div>
      </div>
      {o.localizacao && (
        <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{o.localizacao}
          {o.latitude && o.longitude && <a className="ml-1 text-primary hover:underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${o.latitude},${o.longitude}`}>ver no mapa</a>}</p>
      )}
      <div className="mt-4 flex items-center gap-2"><Progress value={o.percentual_execucao} className="h-2" /><span className="text-sm font-medium">{o.percentual_execucao}%</span></div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div><p className="text-muted-foreground">Valor atualizado</p><p className="font-semibold">{brl(valorAtualizadoObra(o))}</p></div>
        <div><p className="text-muted-foreground">Valor pago</p><p className="font-semibold">{brl(Number(o.valor_pago))}</p></div>
      </div>

      <div className="mt-6 space-y-6">
          {o.descricao && <p className="text-sm">{o.descricao}</p>}
          {o.situacao === 'paralisada' && o.motivo_paralisacao && (
            <p className="rounded-md bg-destructive/10 p-2 text-sm text-destructive"><strong>Motivo da paralisação:</strong> {o.motivo_paralisacao}</p>
          )}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Empresa</dt><dd>{o.empresa_contratada || '-'}{o.cnpj_contratada && <span className="block text-xs text-muted-foreground">{formatDocumentoFornecedor(o.cnpj_contratada)}</span>}</dd>
            <dt className="text-muted-foreground">Contrato</dt><dd>{o.numero_contrato || '-'}</dd>
            <dt className="text-muted-foreground">Licitação</dt><dd>{[o.modalidade_licitacao, o.numero_processo_licitatorio].filter(Boolean).join(' • ') || '-'}</dd>
            <dt className="text-muted-foreground">Fonte do recurso</dt><dd>{o.fonte_recurso || (o.emendas ? `Emenda ${o.emendas.numero ?? ''}` : '-')}</dd>
            <dt className="text-muted-foreground">Valor contratado</dt><dd>{brl(Number(o.valor_contratado))}</dd>
            <dt className="text-muted-foreground">Aditivos</dt><dd>{brl(Number(o.valor_aditivos))}</dd>
            <dt className="text-muted-foreground">Início</dt><dd>{dt(o.data_inicio)}</dd>
            <dt className="text-muted-foreground">Término previsto</dt><dd>{dt(o.data_prevista_termino)}</dd>
            <dt className="text-muted-foreground">Conclusão</dt><dd>{dt(o.data_conclusao)}</dd>
            <dt className="text-muted-foreground">Fiscal</dt><dd>{o.fiscal_responsavel || '-'}</dd>
          </dl>
          {o.emenda_id && <Link to={`/p/${slug}/emenda/${o.emenda_id}`} className="text-sm text-primary hover:underline">Ver emenda vinculada</Link>}

          {(o.obra_itens ?? []).length > 0 && (
            <section className="text-sm">
              <h3 className="font-semibold">Itens da obra ({o.obra_itens.length})</h3>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead><tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-1 pr-2">Item</th><th className="pr-2">Descrição</th><th className="pr-2">Un.</th><th className="pr-2 text-right">Qtd.</th>
                    <th className="pr-2 text-right">Total estimado</th><th className="text-right">Total contratado</th>
                  </tr></thead>
                  <tbody>
                    {[...o.obra_itens].sort((a: any, b: any) => a.numero_item - b.numero_item).map((i: any) => (
                      <tr key={i.id} className="border-b border-border/50">
                        <td className="py-1 pr-2">{i.numero_item}</td><td className="pr-2">{i.descricao}</td><td className="pr-2">{i.unidade}</td>
                        <td className="pr-2 text-right">{Number(i.quantidade).toLocaleString('pt-BR')}</td>
                        <td className="pr-2 text-right">{brl(Number(i.valor_unitario_estimado) * Number(i.quantidade))}</td>
                        <td className="text-right">{i.valor_unitario_contratado == null ? '-' : brl(Number(i.valor_unitario_contratado) * Number(i.quantidade))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(o.obra_itens ?? []).length === 0 && <p className="text-sm text-muted-foreground">Nenhum item cadastrado para esta obra.</p>}

          <ObraExecucaoTable itens={o.obra_itens ?? []} />
          {medicoes.some((m) => !m.obra_medicao_itens?.length) && <p className="text-sm text-muted-foreground">Há medições sem detalhamento dos itens. Os totais calculados pelas medições incluem somente os itens detalhados e podem não representar toda a execução da obra.</p>}

          <section className="space-y-2">
            <h3 className="text-sm font-semibold">Medições e fotos ({medicoes.length})</h3>
            {medicoes.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma medição publicada.</p> : (
              <ul className="space-y-2">
                {medicoes.map((m) => (
                  <li key={m.id} className="space-y-2 rounded-md border border-border p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="secondary">{m.numero}ª medição</Badge>
                      <span className="text-muted-foreground">{dt(m.data_medicao)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div><p className="text-xs text-muted-foreground">Valor desta medição</p><p className="font-semibold">{brl(Number(m.valor_medido))}</p></div>
                      <div><p className="text-xs text-muted-foreground">Pago acumulado</p><p className="font-semibold">{brl(m.valor_acumulado)}</p></div>
                    </div>
                    <p className="text-xs text-muted-foreground">Execução física acumulada nesta medição: <strong className="text-foreground">{m.percentual}%</strong></p>
                    <div className="rounded-md border-l-2 border-primary bg-primary/5 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">O que foi medido</p>
                      <p className="mt-1 whitespace-pre-wrap">{m.descricao || 'Descrição não informada.'}</p>
                    </div>
                    {m.foto_url && <a href={m.foto_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">Ver foto da medição <ExternalLink className="h-3 w-3" /></a>}
                    <MedicaoAnexos medicao={m} numero={m.numero} />
                    <MedicaoItensTable itens={o.obra_itens ?? []} linhas={m.obra_medicao_itens ?? []} />
                  </li>
                ))}
              </ul>
            )}
          </section>
      </div>
    </article>
  );
};

export default ObraPublicCard;
