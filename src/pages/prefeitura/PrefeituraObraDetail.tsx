import { Link, useParams, useSearchParams } from 'react-router-dom';
import { usePrefeituraBySlug } from '@/hooks/usePrefeituras';
import { useObras } from '@/hooks/useObras';
import ObraPublicCard from '@/components/obras/ObraPublicCard';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Building2, Download, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { parseSafeDate } from '@/lib/safeDate';
import { csvRelatorioObra } from '@/lib/obraRelatorio';

const PrefeituraObraDetail = () => {
  const { slug, id } = useParams<{ slug: string; id: string }>();
  const [params] = useSearchParams();
  const { data: prefeitura, isLoading: lp, error: ep } = usePrefeituraBySlug(slug ?? '');
  const { data: obras, isLoading, error } = useObras(prefeitura?.id);
  const obra = obras?.find((o) => o.id === id);
  const voltar = `/p/${slug}/obras${params.size ? `?${params.toString()}` : ''}`;
  const exportar = () => {
    if (!obra || !prefeitura) return;
    const url = URL.createObjectURL(new Blob([csvRelatorioObra(obra, prefeitura.nome)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-completo-obra-${obra.id}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };

  if (lp || isLoading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (ep || !prefeitura || error || !obra) return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">{error ? 'Erro ao carregar obra.' : 'Obra não encontrada'}</h1>
      <Button asChild variant="outline"><Link to={voltar}>Voltar para obras</Link></Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-[1800px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            {prefeitura.logo_url ? <img src={prefeitura.logo_url} alt={prefeitura.nome} className="h-12 w-12 rounded-lg object-contain" /> : <Building2 className="h-10 w-10 text-primary" />}
            <div><h1 className="text-xl font-bold">{prefeitura.nome}</h1><p className="text-sm text-muted-foreground">Portal de Transparência • Detalhes da Obra</p></div>
          </div>
          <Button asChild variant="outline"><Link to={voltar}><ArrowLeft className="mr-2 h-4 w-4" />Voltar para obras</Link></Button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1800px] space-y-4 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Atualizado em {format(parseSafeDate(obra.updated_at), 'dd/MM/yyyy')}.</p>
          <Button variant="outline" onClick={exportar}><Download className="mr-2 h-4 w-4" />Exportar obra completa CSV</Button>
        </div>
        <ObraPublicCard obra={obra} slug={slug} />
      </main>
    </div>
  );
};

export default PrefeituraObraDetail;