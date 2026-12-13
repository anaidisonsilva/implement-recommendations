import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { usePrefeituraBySlug, useUpdateMenuObras } from '@/hooks/usePrefeituras';
import { Obra, useDeleteObra, useObras } from '@/hooks/useObras';
import { SITUACAO_OBRA_CLASS, SITUACAO_OBRA_LABEL, isObraAtrasada, valorAtualizadoObra, anoObra } from '@/lib/obras';
import YearFilter from '@/components/dashboard/YearFilter';
import { useYearParam } from '@/hooks/useYearParam';
import ObraFormDialog from '@/components/obras/ObraFormDialog';
import MedicoesDialog from '@/components/obras/MedicoesDialog';
import ObraExecucaoDialog from '@/components/obras/ObraExecucaoDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { HardHat, Loader2, Pencil, Plus, Ruler, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const brl = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

const PrefeituraObrasAdmin = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: prefeitura } = usePrefeituraBySlug(slug ?? '');
  const { data: obras, isLoading, error } = useObras(prefeitura?.id);
  const { selectedYear: anoParam, setSelectedYear } = useYearParam();
  const ano = anoParam || String(new Date().getFullYear());
  const obrasAno = useMemo(() => (obras ?? []).filter((o) => ano === 'todos' || anoObra(o) === Number(ano)), [obras, ano]);
  const del = useDeleteObra();
  const updateMenuObras = useUpdateMenuObras();
  const [busca, setBusca] = useState('');
  const [editing, setEditing] = useState<Obra | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [medicoesObra, setMedicoesObra] = useState<any>(null);
  const [toDelete, setToDelete] = useState<Obra | null>(null);
  const [execucaoId, setExecucaoId] = useState<string | null>(null);
  const execucaoObra = obras?.find((o) => o.id === execucaoId);

  const { data: emendas = [] } = useQuery({
    queryKey: ['emendas', 'prefeitura', prefeitura?.id, 'para-obras'],
    enabled: !!prefeitura?.id,
    queryFn: async () => {
      const { data, error } = await supabase.from('emendas').select('id, numero, objeto')
        .eq('prefeitura_id', prefeitura!.id).order('data_disponibilizacao', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const filtered = useMemo(() => {
    const q = busca.toLowerCase();
    return obrasAno.filter((o) => !q || [o.objeto, o.empresa_contratada, o.numero_contrato, o.localizacao]
      .some((v) => v?.toLowerCase().includes(q)));
  }, [obrasAno, busca]);

  const current = medicoesObra ? (obras ?? []).find((o) => o.id === medicoesObra.id) : null;

  if (!prefeitura || isLoading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (error) return <p className="text-destructive">Erro ao carregar obras.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold"><HardHat className="h-6 w-6 text-primary" /> Obras Públicas</h1>
          <p className="text-sm text-muted-foreground">Cadastro e acompanhamento das obras, conforme a ATRICON.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
        <YearFilter selectedYear={ano} onYearChange={setSelectedYear} />
        <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus className="mr-2 h-4 w-4" />Nova obra</Button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-4">
        <div>
          <label htmlFor="mostrar-obras-publico" className="text-sm font-medium">Mostrar Obras no portal público</label>
          <p className="text-sm text-muted-foreground">Quando desativado, o botão Obras deixa de aparecer na página pública da prefeitura.</p>
        </div>
        <Switch
          id="mostrar-obras-publico"
          checked={prefeitura.mostrar_obras_publico !== false}
          disabled={updateMenuObras.isPending}
          onCheckedChange={(mostrar) => updateMenuObras.mutate({ id: prefeitura.id, mostrar })}
        />
      </div>

      <Input placeholder="Buscar por objeto, empresa, contrato ou local" value={busca} onChange={(e) => setBusca(e.target.value)} className="max-w-md" />

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Objeto</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead>Emenda</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead className="text-right">Valor atualizado</TableHead>
              <TableHead className="text-right">Pago</TableHead>
              <TableHead className="w-40">Execução física</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={8} className="py-10 text-center text-muted-foreground">Nenhuma obra cadastrada.</TableCell></TableRow>
            )}
            {filtered.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="max-w-xs">
                  <p className="font-medium">{o.objeto}</p>
                  {o.localizacao && <p className="text-xs text-muted-foreground">{o.localizacao}</p>}
                </TableCell>
                <TableCell>
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', SITUACAO_OBRA_CLASS[o.situacao])}>{SITUACAO_OBRA_LABEL[o.situacao]}</span>
                  {isObraAtrasada(o) && <span className="ml-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">Atrasada</span>}
                </TableCell>
                <TableCell>{(o as any).emendas?.numero || (o.emenda_id ? 'S/N' : '-')}</TableCell>
                <TableCell>{o.empresa_contratada || '-'}</TableCell>
                <TableCell className="text-right">{brl(valorAtualizadoObra(o))}</TableCell>
                <TableCell className="text-right">{brl(Number(o.valor_pago))}</TableCell>
                <TableCell><div className="flex items-center gap-2"><Progress value={o.percentual_execucao} className="h-2" /><span className="text-xs">{o.percentual_execucao}%</span></div></TableCell>
                <TableCell className="whitespace-nowrap text-right">
                  <Button variant="outline" size="sm" onClick={() => setExecucaoId(o.id)}>Itens executados</Button>
                  <Button variant="ghost" size="icon" aria-label="Medições" onClick={() => setMedicoesObra(o)}><Ruler className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => { setEditing(o); setFormOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" aria-label="Excluir" onClick={() => setToDelete(o)}><Trash2 className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ObraFormDialog open={formOpen} onOpenChange={setFormOpen} prefeituraId={prefeitura.id} obra={editing} emendas={emendas} />
      {execucaoObra && <ObraExecucaoDialog key={execucaoObra.id} obraId={execucaoObra.id} objeto={execucaoObra.objeto} itens={execucaoObra.obra_itens ?? []} onClose={() => setExecucaoId(null)} />}
      {current && (
        <MedicoesDialog open={!!medicoesObra} onOpenChange={(o) => !o && setMedicoesObra(null)}
          obraId={current.id} obraObjeto={current.objeto} medicoes={current.obra_medicoes ?? []} itens={current.obra_itens ?? []} />
      )}
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Excluir a obra "{toDelete?.objeto}"?</AlertDialogTitle></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => toDelete && del.mutate(toDelete.id)}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default PrefeituraObrasAdmin;
