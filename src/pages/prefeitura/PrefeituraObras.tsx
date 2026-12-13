import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { usePrefeituraBySlug } from '@/hooks/usePrefeituras';
import { useObras } from '@/hooks/useObras';
import { SITUACAO_OBRA_LABEL, SituacaoObra, isObraAtrasada, valorAtualizadoObra, anoObra } from '@/lib/obras';
import YearFilter from '@/components/dashboard/YearFilter';
import { useYearParam } from '@/hooks/useYearParam';
import { parseSafeDate } from '@/lib/safeDate';
import { formatDocumentoFornecedor } from '@/lib/documento';
import ObraPublicCard from '@/components/obras/ObraPublicCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Building2, Download, HardHat, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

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
            <div className="grid items-start gap-4 lg:grid-cols-2">
              {filtered.map((obra) => <ObraPublicCard key={obra.id} obra={obra} slug={slug} />)}
            </div>
          )}
      </main>
    </div>
  );
};

export default PrefeituraObras;
