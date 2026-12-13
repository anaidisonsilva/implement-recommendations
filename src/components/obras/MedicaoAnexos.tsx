import { useState } from 'react';
import { ExternalLink, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUploadMedicaoDrive, type ObraMedicao } from '@/hooks/useObras';

const tipos = [
  { tipo: 'medicao', campo: 'medicao_pdf_url', titulo: 'PDF da medição' },
  { tipo: 'fotografico', campo: 'relatorio_fotografico_pdf_url', titulo: 'Relatório fotográfico em PDF' },
] as const;

const MedicaoAnexos = ({ medicao, numero, editar = false }: { medicao: ObraMedicao; numero: number; editar?: boolean }) => {
  const upload = useUploadMedicaoDrive();
  const [urls, setUrls] = useState<Record<string, string>>({});
  return <div className="grid gap-3 sm:grid-cols-2">
    {tipos.map(({ tipo, campo, titulo }) => {
      const url = urls[campo] || medicao[campo];
      return <div key={tipo} className="space-y-1 rounded-md border border-border p-2">
        <p className="text-xs font-medium">{titulo}</p>
        {url ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">Abrir {titulo.toLowerCase()} <ExternalLink className="h-3 w-3" /></a> : <p className="text-xs text-muted-foreground">Não anexado.</p>}
        {editar && <>
          <Label className="text-xs" htmlFor={`${tipo}-${medicao.id}`}>{url ? 'Substituir' : 'Anexar'} {titulo.toLowerCase()} — {numero}ª medição</Label>
          <Input id={`${tipo}-${medicao.id}`} type="file" accept=".pdf,application/pdf" disabled={upload.isPending} onChange={async (e) => {
            const input = e.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            try {
              const result = await upload.mutateAsync({ file, medicaoId: medicao.id, tipo });
              setUrls((prev) => ({ ...prev, [campo]: result.url }));
            } catch { /* A mensagem da mutation informa a falha e mantém o anexo anterior. */ }
            finally { input.value = ''; }
          }} />
        </>}
      </div>;
    })}
    {upload.isPending && <p className="flex items-center gap-1 text-xs text-muted-foreground sm:col-span-2"><Loader2 className="h-3 w-3 animate-spin" />Enviando PDF ao Google Drive…</p>}
    {editar && <p className="text-xs text-muted-foreground sm:col-span-2">PDFs de até 10 MB. Os anexos ficam disponíveis no portal público.</p>}
  </div>;
};

export default MedicaoAnexos;