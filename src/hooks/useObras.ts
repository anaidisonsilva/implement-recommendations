import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';

export type Obra = Database['public']['Tables']['obras']['Row'];
export type ObraInsert = Database['public']['Tables']['obras']['Insert'];
export type ObraMedicao = Database['public']['Tables']['obra_medicoes']['Row'];
export type ObraMedicaoInsert = Database['public']['Tables']['obra_medicoes']['Insert'];

export const useObras = (prefeituraId?: string) =>
  useQuery({
    queryKey: ['obras', prefeituraId],
    enabled: !!prefeituraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('obras')
        .select('*, emendas(numero, nome_parlamentar, esfera), obra_medicoes(*)')
        .eq('prefeitura_id', prefeituraId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const useSaveObra = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...values }: ObraInsert & { id?: string }) => {
      if (id) {
        const { error } = await supabase.from('obras').update(values).eq('id', id);
        if (error) throw error;
      } else {
        const { data: u } = await supabase.auth.getUser();
        const { error } = await supabase.from('obras').insert({ ...values, created_by: u.user?.id });
        if (error) throw error;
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
      // mantém o percentual da obra igual ao da última medição
      await supabase.from('obras').update({ percentual_execucao: values.percentual }).eq('id', values.obra_id);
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
    onSuccess: () => qc.invalidateQueries({ queryKey: ['obras'] }),
  });
};
