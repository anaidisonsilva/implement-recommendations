CREATE TYPE public.situacao_obra AS ENUM ('nao_iniciada','em_andamento','paralisada','concluida','cancelada');

CREATE TABLE public.obras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prefeitura_id uuid NOT NULL REFERENCES public.prefeituras(id) ON DELETE CASCADE,
  emenda_id uuid REFERENCES public.emendas(id) ON DELETE SET NULL,
  objeto text NOT NULL,
  descricao text,
  localizacao text,
  latitude numeric,
  longitude numeric,
  situacao public.situacao_obra NOT NULL DEFAULT 'nao_iniciada',
  motivo_paralisacao text,
  numero_contrato text,
  numero_processo_licitatorio text,
  modalidade_licitacao text,
  empresa_contratada text,
  cnpj_contratada text,
  fiscal_responsavel text,
  fonte_recurso text,
  valor_contratado numeric NOT NULL DEFAULT 0,
  valor_aditivos numeric NOT NULL DEFAULT 0,
  valor_pago numeric NOT NULL DEFAULT 0,
  percentual_execucao integer NOT NULL DEFAULT 0,
  data_inicio date,
  data_prevista_termino date,
  data_conclusao date,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX obras_prefeitura_idx ON public.obras (prefeitura_id, created_at DESC);
CREATE INDEX obras_emenda_idx ON public.obras (emenda_id);

CREATE TABLE public.obra_medicoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id uuid NOT NULL REFERENCES public.obras(id) ON DELETE CASCADE,
  data_medicao date NOT NULL,
  percentual integer NOT NULL DEFAULT 0,
  valor_medido numeric NOT NULL DEFAULT 0,
  descricao text,
  foto_url text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX obra_medicoes_obra_idx ON public.obra_medicoes (obra_id, data_medicao DESC);

ALTER TABLE public.obras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.obra_medicoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Obras públicas" ON public.obras FOR SELECT USING (true);
CREATE POLICY "Criar obras da prefeitura" ON public.obras FOR INSERT TO authenticated
  WITH CHECK (public.user_belongs_to_prefeitura((select auth.uid()), prefeitura_id));
CREATE POLICY "Editar obras da prefeitura" ON public.obras FOR UPDATE TO authenticated
  USING (public.user_belongs_to_prefeitura((select auth.uid()), prefeitura_id));
CREATE POLICY "Excluir obras da prefeitura" ON public.obras FOR DELETE TO authenticated
  USING (public.user_belongs_to_prefeitura((select auth.uid()), prefeitura_id));

CREATE POLICY "Medições públicas" ON public.obra_medicoes FOR SELECT USING (true);
CREATE POLICY "Criar medições" ON public.obra_medicoes FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.obras o WHERE o.id = obra_id AND public.user_belongs_to_prefeitura((select auth.uid()), o.prefeitura_id)));
CREATE POLICY "Editar medições" ON public.obra_medicoes FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.obras o WHERE o.id = obra_id AND public.user_belongs_to_prefeitura((select auth.uid()), o.prefeitura_id)));
CREATE POLICY "Excluir medições" ON public.obra_medicoes FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.obras o WHERE o.id = obra_id AND public.user_belongs_to_prefeitura((select auth.uid()), o.prefeitura_id)));

CREATE TRIGGER obras_updated_at BEFORE UPDATE ON public.obras FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER obras_audit AFTER INSERT OR UPDATE OR DELETE ON public.obras FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();