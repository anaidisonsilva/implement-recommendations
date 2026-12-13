CREATE TABLE public.obra_itens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id uuid NOT NULL REFERENCES public.obras(id) ON DELETE CASCADE,
  lote text,
  numero_item integer NOT NULL,
  codigo text,
  descricao text NOT NULL,
  unidade text,
  quantidade numeric NOT NULL DEFAULT 1,
  valor_unitario_estimado numeric NOT NULL DEFAULT 0,
  valor_unitario_contratado numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX obra_itens_obra_idx ON public.obra_itens (obra_id, numero_item);
ALTER TABLE public.obra_itens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Itens de obra públicos" ON public.obra_itens FOR SELECT USING (true);
CREATE POLICY "Criar itens de obra" ON public.obra_itens FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.obras o WHERE o.id = obra_id AND public.user_belongs_to_prefeitura((select auth.uid()), o.prefeitura_id)));
CREATE POLICY "Editar itens de obra" ON public.obra_itens FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.obras o WHERE o.id = obra_id AND public.user_belongs_to_prefeitura((select auth.uid()), o.prefeitura_id)));
CREATE POLICY "Excluir itens de obra" ON public.obra_itens FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.obras o WHERE o.id = obra_id AND public.user_belongs_to_prefeitura((select auth.uid()), o.prefeitura_id)));