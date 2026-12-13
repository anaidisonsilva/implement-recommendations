import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { FunctionsHttpError } from '@supabase/supabase-js';

export type Obra = Database['public']['Tables']['obras']['Row'];
export type ObraInsert = Database['public']['Tables']['obras']['Insert'];
export type ObraItemInsert = Database['public']['Tables']['obra_itens']['Insert'];
export type ObraItem = Database['public']['Tables']['obra_itens']['Row'];
export type ObraMedicao = Database['public']['Tables']['obra_medicoes']['Row'];
export type ObraMedicaoInsert = Database['public']['Tables']['obra_medicoes']['Insert'];

export const useSaveExecucaoItens = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ obraId, itens }: { obraId: string; itens: { id: string; quantidade_executada: number | null; valor_unitario_pago: number | null }[] }) => {
      const { error } = await supabase.rpc('salvar_execucao_itens', { _obra_id: obraId, _itens: itens });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['obras'] }); toast.success('Execução dos itens salva e publicada.'); },
    onError: (e: Error) => toast.error('Erro ao salvar execução: ' + e.message),
  });
};

export const useAddObraItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (item: ObraItemInsert) => {
      const { data, error } = await supabase.from('obra_itens').insert(item).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['obras'] }),
    onError: (e: Error) => toast.error('Erro ao cadastrar item: ' + e.message),
  });
};

export const useUploadMedicaoDrive = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ file, medicaoId, tipo }: { file: File; medicaoId: string; tipo: 'medicao' | 'fotografico' }) => {
      if (!file.name.toLowerCase().endsWith('.pdf') || file.size === 0 || file.size > 10 * 1024 * 1024) throw new Error('Envie um PDF de até 10 MB.');
      const form = new FormData();
      form.append('file', file);
      form.append('medicaoId', medicaoId);
      form.append('tipo', tipo);
      const { data, error } = await supabase.functions.invoke('upload-medicao-drive', { body: form });
      if (error) {
        if (error instanceof FunctionsHttpError) {
          const body = await error.context.json().catch(() => null);
          throw new Error(body?.error || error.message);
        }
        throw error;
      }
      if (data?.error) throw new Error(data.error);
      return data as { url: string };
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['obras'] }); toast.success('PDF enviado ao Google Drive.'); },
    onError: (e: Error) => toast.error('Erro ao enviar PDF: ' + e.message),
  });
};

export const useObras = (prefeituraId?: string) =>
  useQuery({
    queryKey: ['obras', prefeituraId],
    enabled: !!prefeituraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('obras')
        .select('*, emendas(numero, nome_parlamentar, esfera), obra_medicoes(*), obra_itens(*)')
        .eq('prefeitura_id', prefeituraId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const useSaveObra = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, itens, ...values }: ObraInsert & { id?: string; itens?: Omit<ObraItemInsert, 'obra_id'>[] }) => {
      let obraId = id;
      if (id) {
        const { error } = await supabase.from('obras').update(values).eq('id', id);
        if (error) throw error;
      } else {
        const { data: u } = await supabase.auth.getUser();
        const { data, error } = await supabase.from('obras').insert({ ...values, created_by: u.user?.id }).select('id').single();
        if (error) throw error;
        obraId = data.id;
      }
      if (itens && obraId) {
        const { error } = await supabase.rpc('substituir_itens_obra', { _obra_id: obraId, _itens: itens });
        if (error) throw new Error('Dados da obra salvos, mas os itens não foram substituídos: ' + error.message);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['obras'] });
      toast.success('Obra salva');
    },
    onError: (e: Error) => toast.error('Erro ao salvar obra: ' + e.message),
  });
};

export const useDeleteObra = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('obras').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['obras'] });
      toast.success('Obra excluída');
    },
    onError: (e: Error) => toast.error('Erro ao excluir: ' + e.message),
  });
};

export const useAddMedicao = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: ObraMedicaoInsert) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from('obra_medicoes').insert({ ...values, created_by: u.user?.id });
      if (error) throw error;
      // O gatilho do banco soma as medições no valor pago e aplica o percentual mais recente.
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['obras'] });
      toast.success('Medição registrada');
    },
    onError: (e: Error) => toast.error('Erro ao registrar medição: ' + e.message),
  });
};

export const useDeleteMedicao = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('obra_medicoes').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['obras'] });
      toast.success('Medição excluída e totais da obra atualizados');
    },
    onError: (e: Error) => toast.error('Erro ao excluir medição: ' + e.message),
  });
};
