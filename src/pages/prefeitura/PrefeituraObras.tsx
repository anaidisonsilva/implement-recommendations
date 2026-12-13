import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { usePrefeituraBySlug } from '@/hooks/usePrefeituras';
import { useObras } from '@/hooks/useObras';
import { SITUACAO_OBRA_CLASS, SITUACAO_OBRA_LABEL, SituacaoObra, isObraAtrasada, valorAtualizadoObra, anoObra } from '@/lib/obras';
import YearFilter from '@/components/dashboard/YearFilter';
import { useYearParam } from '@/hooks/useYearParam';
import { parseSafeDate } from '@/lib/safeDate';
import { formatDocumentoFornecedor } from '@/lib/documento';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Building2, Download, ExternalLink, HardHat, Loader2, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

const brl = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
const dt = (d?: string | null) => (d ? format(parseSafeDate(d), 'dd/MM/yyyy') : '-');

const PrefeituraObras = () => {
  const { slug } = useParams<{ slug: string }>();
  const [params, setParams] = useSearchParams();
  const situacao = params.get('situacao') ?? 'todas';
  const busca = params.get('q') ?? '';
  const { data: prefeitura, isLoading: lp, error: ep } = usePrefeituraBySlug(slug ?? '');
  const { data: obras, isLoading, error } = useObras(prefeitura?.id);
  const { selectedYear: anoParam, setSelectedYear } = useYearParam();
  const ano = anoParam || String(new Date().getFullYear());
  const obrasAno = useMemo(() => (obras ?? []).filter((o) => ano === 'todos' || anoObra(o) === Number(ano)), [obras, ano]);

  const setParam = (k: string, v: string) => setParams((prev) => {
    const p = new URLSearchParams(prev);
    if (!v || v === 'todas') p.delete(k); else p.set(k, v);
    return p;
  }, { replace: true });

  const stats = useMemo(() => {
    const list = obrasAno;
    return {
      total: list.length,
      andamento: list.filter((o) => o.situacao === 'em_andamento').length,
      paralisadas: list.filter((o) => o.situacao === 'paralisada').length,
      concluidas: list.filter((o) => o.situacao === 'concluida').length,
      atrasadas: list.filter((o) => isObraAtrasada(o)).length,
      contratado: list.reduce((a, o) => a + valorAtualizadoObra(o), 0),
      pago: list.reduce((a, o) => a + Number(o.valor_pago), 0),
    };
  }, [obrasAno]);

  const filtered = useMemo(() => {
    const q = busca.toLowerCase();
    return obrasAno.filter((o) =>
      (situacao === 'todas' || (situacao === 'atrasadas' ? isObraAtrasada(o) : o.situacao === situacao)) &&
      (!q || [o.objeto, o.empresa_contratada, o.numero_contrato, o.localizacao].some((v) => v?.toLowerCase().includes(q))));
  }, [obrasAno, situacao, busca]);

  const exportCsv = () => {
    const head = ['Objeto','Localização','Situação','Motivo paralisação','Empresa','CNPJ/CPF','Contrato','Processo licitatório','Modalidade','Fonte do recurso','Emenda','Valor contratado','Aditivos','Valor atualizado','Valor pago','Execução física %','Início','Término previsto','Conclusão','Fiscal'];
    const rows = filtered.map((o: any) => [o.objeto, o.localizacao, SITUACAO_OBRA_LABEL[o.situacao as SituacaoObra], o.motivo_paralisacao, o.empresa_contratada,
      formatDocumentoFornecedor(o.cnpj_contratada), o.numero_contrato, o.numero_processo_licitatorio, o.modalidade_licitacao, o.fonte_recurso, o.emendas?.numero,
      o.valor_contratado, o.valor_aditivos, valorAtualizadoObra(o), o.valor_pago, o.percentual_execucao, dt(o.data_inicio), dt(o.data_prevista_termino), dt(o.data_conclusao), o.fiscal_responsavel]);
    const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = `obras-${slug}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  if (lp) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (ep || !prefeitura) return (
    <div className="flex min-h-screen flex-col items-center justify-center"><Building2 className="h-16 w-16 text-muted-foreground" />
      <h1 className="mt-4 text-2xl font-bold">Prefeitura não encontrada</h1><Button asChild className="mt-6"><Link to="/">Voltar</Link></Button></div>
  );

  const cards = [
    ['Total de obras', stats.total], ['Em andamento', stats.andamento], ['Paralisadas', stats.paralisadas],
    ['Concluídas', stats.concluidas], ['Atrasadas', stats.atrasadas],
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-[1800px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            {prefeitura.logo_url ? <img src={prefeitura.logo_url} alt={prefeitura.nome} className="h-12 w-12 rounded-lg object-contain" />
              : <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10"><Building2 className="h-6 w-6 text-primary" /></div>}
            <div>
              <h1 className="text-xl font-bold">{prefeitura.nome}</h1>
              <p className="text-sm text-muted-foreground">Portal de Transparência • Obras Públicas</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <YearFilter selectedYear={ano} onYearChange={setSelectedYear} />
            <Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" />Exportar CSV</Button>
            <Button variant="outline" asChild><Link to={`/p/${slug}`}><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Link></Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1800px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {cards.map(([l, v]) => (
            <div key={l} className="rounded-lg border border-border bg-card p-4"><p className="text-sm text-muted-foreground">{l}</p><p className="text-2xl font-bold">{v}</p></div>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-4"><p className="text-sm text-muted-foreground">Valor contratado (com aditivos)</p><p className="text-2xl font-bold">{brl(stats.contratado)}</p></div>
          <div className="rounded-lg border border-border bg-card p-4"><p className="text-sm text-muted-foreground">Valor pago</p><p className="text-2xl font-bold">{brl(stats.pago)}</p></div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Input placeholder="Buscar por objeto, empresa, contrato ou local" defaultValue={busca} onChange={(e) => setParam('q', e.target.value)} className="max-w-md" />
          <Select value={situacao} onValueChange={(v) => setParam('situacao', v)}>
            <SelectTrigger className="w-52" aria-label="Situação"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as situações</SelectItem>
              {Object.entries(SITUACAO_OBRA_LABEL).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
              <SelectItem value="atrasadas">Atrasadas</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          : error ? <p className="text-destructive">Erro ao carregar obras.</p>
          : filtered.length === 0 ? (
            <div className="rounded-lg border border-border bg-card py-16 text-center">
              <HardHat className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-3 text-muted-foreground">Nenhuma obra encontrada para os filtros selecionados.</p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filtered.map((o: any) => {
                const medicoes = [...(o.obra_medicoes ?? [])].sort((a: any, b: any) => b.data_medicao.localeCompare(a.data_medicao));
                return (
                  <article key={o.id} className="space-y-3 rounded-lg border border-border bg-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="text-lg font-semibold">{o.objeto}</h2>
                      <div className="flex gap-1">
                        <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', SITUACAO_OBRA_CLASS[o.situacao as SituacaoObra])}>{SITUACAO_OBRA_LABEL[o.situacao as SituacaoObra]}</span>
                        {isObraAtrasada(o) && <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">Atrasada</span>}
                      </div>
                    </div>
                    {o.localizacao && (
                      <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{o.localizacao}
                        {o.latitude && o.longitude && <a className="ml-1 text-primary hover:underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${o.latitude},${o.longitude}`}>ver no mapa</a>}</p>
                    )}
                    {o.descricao && <p className="text-sm">{o.descricao}</p>}
                    {o.situacao === 'paralisada' && o.motivo_paralisacao && (
                      <p className="rounded-md bg-destructive/10 p-2 text-sm text-destructive"><strong>Motivo da paralisação:</strong> {o.motivo_paralisacao}</p>
                    )}
                    <div className="flex items-center gap-2"><Progress value={o.percentual_execucao} className="h-2" /><span className="text-sm font-medium">{o.percentual_execucao}%</span></div>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <dt className="text-muted-foreground">Empresa</dt><dd>{o.empresa_contratada || '-'}{o.cnpj_contratada && <span className="block text-xs text-muted-foreground">{formatDocumentoFornecedor(o.cnpj_contratada)}</span>}</dd>
                      <dt className="text-muted-foreground">Contrato</dt><dd>{o.numero_contrato || '-'}</dd>
                      <dt className="text-muted-foreground">Licitação</dt><dd>{[o.modalidade_licitacao, o.numero_processo_licitatorio].filter(Boolean).join(' • ') || '-'}</dd>
                      <dt className="text-muted-foreground">Fonte do recurso</dt><dd>{o.fonte_recurso || (o.emendas ? `Emenda ${o.emendas.numero ?? ''}` : '-')}</dd>
                      <dt className="text-muted-foreground">Valor contratado</dt><dd>{brl(Number(o.valor_contratado))}</dd>
                      <dt className="text-muted-foreground">Aditivos</dt><dd>{brl(Number(o.valor_aditivos))}</dd>
                      <dt className="text-muted-foreground">Valor pago</dt><dd>{brl(Number(o.valor_pago))}</dd>
                      <dt className="text-muted-foreground">Início</dt><dd>{dt(o.data_inicio)}</dd>
                      <dt className="text-muted-foreground">Término previsto</dt><dd>{dt(o.data_prevista_termino)}</dd>
                      <dt className="text-muted-foreground">Conclusão</dt><dd>{dt(o.data_conclusao)}</dd>
                      <dt className="text-muted-foreground">Fiscal</dt><dd>{o.fiscal_responsavel || '-'}</dd>
                    </dl>
                    {o.emenda_id && <Link to={`/p/${slug}/emenda/${o.emenda_id}`} className="text-sm text-primary hover:underline">Ver emenda vinculada</Link>}
                    {(o.obra_itens ?? []).length > 0 && (
                      <details className="text-sm">
                        <summary className="cursor-pointer font-medium">Itens da obra ({o.obra_itens.length})</summary>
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
                      </details>
                    )}
                    {medicoes.length > 0 && (
                      <details className="text-sm">
                        <summary className="cursor-pointer font-medium">Medições e fotos ({medicoes.length})</summary>
                        <ul className="mt-2 space-y-1">
                          {medicoes.map((m: any) => (
                            <li key={m.id} className="rounded border border-border p-2">
                              {dt(m.data_medicao)} — {m.percentual}% • {brl(Number(m.valor_medido))}{m.descricao && ` — ${m.descricao}`}
                              {m.foto_url && <a href={m.foto_url} target="_blank" rel="noreferrer" className="ml-2 inline-flex items-center gap-1 text-primary hover:underline">foto <ExternalLink className="h-3 w-3" /></a>}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          )}
      </main>
    </div>
  );
};

export default PrefeituraObras;
