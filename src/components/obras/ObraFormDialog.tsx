import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SITUACAO_OBRA_LABEL, SituacaoObra } from '@/lib/obras';
import { Obra, useSaveObra } from '@/hooks/useObras';
import { ArquivoExp, ArquivoImp, decodeArquivo, juntarItens, parseExp, parseImp, totalItens } from '@/lib/obraArquivos';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  prefeituraId: string;
  obra?: Obra | null;
  emendas: { id: string; numero: string | null; objeto: string }[];
}

const empty = {
  objeto: '', descricao: '', localizacao: '', latitude: '', longitude: '',
  situacao: 'nao_iniciada' as SituacaoObra, motivo_paralisacao: '',
  numero_contrato: '', numero_processo_licitatorio: '', modalidade_licitacao: '',
  empresa_contratada: '', cnpj_contratada: '', fiscal_responsavel: '', fonte_recurso: '',
  valor_contratado: '', valor_aditivos: '', valor_pago: '', percentual_execucao: '0',
  data_inicio: '', data_prevista_termino: '', data_conclusao: '', emenda_id: 'none',
};

const brl = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

const ObraFormDialog = ({ open, onOpenChange, prefeituraId, obra, emendas }: Props) => {
  const [f, setF] = useState(empty);
  const save = useSaveObra();
  const [imp, setImp] = useState<ArquivoImp | null>(null);
  const [exp, setExp] = useState<ArquivoExp | null>(null);
  const [modoValores, setModoValores] = useState<'manual' | 'arquivos'>('manual');

  const lerArquivo = async (file: File | undefined, tipo: 'imp' | 'exp') => {
    if (!file) return;
    try {
      const txt = decodeArquivo(await file.arrayBuffer());
      if (tipo === 'imp') {
        const r = parseImp(txt); setImp(r);
        setF((p) => ({ ...p, numero_processo_licitatorio: p.numero_processo_licitatorio || `${r.processo}/${r.ano}` }));
      } else {
        const r = parseExp(txt); setExp(r);
        setF((p) => ({ ...p, empresa_contratada: r.empresa || p.empresa_contratada, cnpj_contratada: r.cnpj || p.cnpj_contratada }));
      }
    } catch (err: any) {
      toast.error(err.message || 'Arquivo inválido');
    }
  };

  const itensImportados = modoValores === 'arquivos' && imp ? juntarItens(imp, exp) : null;
  const totais = itensImportados ? totalItens(itensImportados) : null;

  useEffect(() => {
    if (modoValores === 'arquivos' && totais && exp && totais.contratado > 0) {
      setF((p) => ({ ...p, valor_contratado: totais.contratado.toFixed(2) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imp, exp, modoValores]);

  useEffect(() => {
    if (!open) return;
    setImp(null); setExp(null); setModoValores('manual');
    if (obra) {
      const o: any = obra;
      const next: any = { ...empty };
      Object.keys(empty).forEach((k) => { next[k] = o[k] == null ? '' : String(o[k]); });
      next.emenda_id = obra.emenda_id ?? 'none';
      setF(next);
    } else setF(empty);
  }, [open, obra]);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  const num = (v: string) => (v === '' ? 0 : Number(v.replace(',', '.')));
  const txt = (v: string) => (v.trim() === '' ? null : v.trim());

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.situacao === 'paralisada' && !f.motivo_paralisacao.trim()) return;
    await save.mutateAsync({
      id: obra?.id,
      prefeitura_id: prefeituraId,
      emenda_id: f.emenda_id === 'none' ? null : f.emenda_id,
      objeto: f.objeto.trim(),
      descricao: txt(f.descricao), localizacao: txt(f.localizacao),
      latitude: f.latitude ? num(f.latitude) : null, longitude: f.longitude ? num(f.longitude) : null,
      situacao: f.situacao,
      motivo_paralisacao: f.situacao === 'paralisada' ? txt(f.motivo_paralisacao) : null,
      numero_contrato: txt(f.numero_contrato), numero_processo_licitatorio: txt(f.numero_processo_licitatorio),
      modalidade_licitacao: txt(f.modalidade_licitacao), empresa_contratada: txt(f.empresa_contratada),
      cnpj_contratada: txt(f.cnpj_contratada), fiscal_responsavel: txt(f.fiscal_responsavel),
      fonte_recurso: txt(f.fonte_recurso),
      valor_contratado: num(f.valor_contratado), valor_aditivos: num(f.valor_aditivos), valor_pago: num(f.valor_pago),
      percentual_execucao: Math.min(100, Math.max(0, Math.round(num(f.percentual_execucao)))),
      data_inicio: txt(f.data_inicio), data_prevista_termino: txt(f.data_prevista_termino),
      data_conclusao: txt(f.data_conclusao),
      itens: itensImportados ?? undefined,
    });
    onOpenChange(false);
  };

  const field = (k: keyof typeof empty, label: string, props: any = {}) => (
    <div className="space-y-1">
      <Label htmlFor={`obra-${k}`}>{label}</Label>
      <Input id={`obra-${k}`} value={f[k]} onChange={set(k)} {...props} />
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader><DialogTitle>{obra ? 'Editar obra' : 'Nova obra'}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <section className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <Label>Emenda vinculada</Label>
              <Select value={f.emenda_id} onValueChange={(v) => setF((p) => ({ ...p, emenda_id: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhuma (recurso próprio)</SelectItem>
                  {emendas.map((e) => (
                    <SelectItem key={e.id} value={e.id}>{(e.numero || 'S/N') + ' — ' + e.objeto.slice(0, 70)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">{field('objeto', 'Objeto da obra *', { required: true })}</div>
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="obra-descricao">Descrição</Label>
              <Textarea id="obra-descricao" value={f.descricao} onChange={set('descricao')} />
            </div>
            <div className="sm:col-span-2">{field('localizacao', 'Localização (endereço)')}</div>
            {field('latitude', 'Latitude')}
            {field('longitude', 'Longitude')}
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Situação *</Label>
              <Select value={f.situacao} onValueChange={(v) => setF((p) => ({ ...p, situacao: v as SituacaoObra }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(SITUACAO_OBRA_LABEL).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {field('percentual_execucao', 'Execução física (%)', { type: 'number', min: 0, max: 100 })}
            {f.situacao === 'paralisada' && (
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="obra-motivo">Motivo da paralisação *</Label>
                <Textarea id="obra-motivo" required value={f.motivo_paralisacao} onChange={set('motivo_paralisacao')} />
              </div>
            )}
            {field('data_inicio', 'Data de início', { type: 'date' })}
            {field('data_prevista_termino', 'Término previsto', { type: 'date' })}
            {field('data_conclusao', 'Data de conclusão', { type: 'date' })}
            {field('fiscal_responsavel', 'Fiscal responsável')}
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            {field('empresa_contratada', 'Empresa contratada')}
            {field('cnpj_contratada', 'CNPJ ou CPF da contratada')}
            {field('numero_contrato', 'Nº do contrato')}
            {field('numero_processo_licitatorio', 'Nº do processo licitatório')}
            {field('modalidade_licitacao', 'Modalidade de licitação')}
            {field('fonte_recurso', 'Fonte do recurso')}
          </section>

          <section className="space-y-3 rounded-md border border-border p-3">
            <p className="text-sm font-medium">Como você quer informar os valores?</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button type="button" variant={modoValores === 'manual' ? 'default' : 'outline'} onClick={() => setModoValores('manual')}>
                Digitar manualmente
              </Button>
              <Button type="button" variant={modoValores === 'arquivos' ? 'default' : 'outline'} onClick={() => setModoValores('arquivos')}>
                Importar arquivos .IMP e .EXP
              </Button>
            </div>
            {modoValores === 'manual' ? (
              <p className="text-sm text-muted-foreground">Digite abaixo o valor contratado, os aditivos e o valor pago. Não é necessário enviar arquivos.</p>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="obra-imp">Arquivo inicial (.IMP)</Label>
                    <Input id="obra-imp" type="file" accept=".imp,.IMP" onChange={(e) => lerArquivo(e.target.files?.[0], 'imp')} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="obra-exp">Arquivo final (.EXP)</Label>
                    <Input id="obra-exp" type="file" accept=".exp,.EXP" onChange={(e) => lerArquivo(e.target.files?.[0], 'exp')} />
                  </div>
                </div>
                {itensImportados ? (
                  <p className="text-sm text-muted-foreground">
                    {itensImportados.length} itens lidos • Estimado {brl(totais!.estimado)}
                    {exp && <> • Contratado {brl(totais!.contratado)} ({exp.empresa})</>}
                    {obra && ' — ao salvar, os itens atuais da obra serão substituídos.'}
                  </p>
                ) : (
                  obra && (obra as any).obra_itens?.length > 0 && <p className="text-sm text-muted-foreground">{(obra as any).obra_itens.length} itens já cadastrados. Envie novos arquivos para substituir.</p>
                )}
              </>
            )}
          </section>

          <section className="grid gap-3 sm:grid-cols-3">
            {field('valor_contratado', 'Valor contratado (R$)', { inputMode: 'decimal', placeholder: 'Digite o valor' })}
            {field('valor_aditivos', 'Aditivos (R$)', { inputMode: 'decimal', placeholder: 'Digite o valor' })}
            {field('valor_pago', 'Valor pago (R$)', { inputMode: 'decimal', placeholder: 'Digite o valor' })}
          </section>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={save.isPending}>Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ObraFormDialog;
