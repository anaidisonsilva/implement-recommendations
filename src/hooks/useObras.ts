import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';

export type Obra = Database['public']['Tables']['obras']['Row'];
export type ObraInsert = Database['public']['Tables']['obras']['Insert'];
export type ObraItemInsert = Database['public']['Tables']['obra_itens']['Insert'];
export type ObraMedicao = Database['public']['Tables']['obra_medicoes']['Row'];
export type ObraMedicaoInsert = Database['public']['Tables']['obra_medicoes']['Insert'];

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
        const { error: de } = await supabase.from('obra_itens').delete().eq('obra_id', obraId);
        if (de) throw de;
        const { error: ie } = await supabase.from('obra_itens').insert(itens.map((i) => ({ ...i, obra_id: obraId! })));
        if (ie) throw new Error('Obra salva, mas os itens não foram gravados: ' + ie.message);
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
