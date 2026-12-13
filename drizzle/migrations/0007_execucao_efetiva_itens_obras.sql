ALTER TABLE public.obra_itens ADD COLUMN quantidade_executada numeric, ADD COLUMN valor_unitario_pago numeric, ADD COLUMN valor_total_pago numeric GENERATED ALWAYS AS (round(quantidade_executada * valor_unitario_pago, 2)) STORED;
ALTER TABLE public.obra_itens ADD CONSTRAINT obra_itens_execucao_nao_negativa CHECK ((quantidade_executada IS NULL OR (quantidade_executada >= 0 AND quantidade_executada < 1000000000000)) AND (valor_unitario_pago IS NULL OR (valor_unitario_pago >= 0 AND valor_unitario_pago < 1000000000000)));
CREATE OR REPLACE FUNCTION public.atualizar_data_obra_por_itens() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN UPDATE public.obras SET updated_at = now() WHERE id = COALESCE(NEW.obra_id, OLD.obra_id); RETURN COALESCE(NEW, OLD); END; $$;
CREATE TRIGGER obra_itens_atualizar_data AFTER INSERT OR UPDATE OR DELETE ON public.obra_itens FOR EACH ROW EXECUTE FUNCTION public.atualizar_data_obra_por_itens();
CREATE TRIGGER obra_itens_audit AFTER INSERT OR UPDATE OR DELETE ON public.obra_itens FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();
CREATE OR REPLACE FUNCTION public.salvar_execucao_itens(_obra_id uuid, _itens jsonb) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_prefeitura uuid; v_item jsonb; v_id uuid; v_q numeric; v_p numeric;
BEGIN
 SELECT prefeitura_id INTO v_prefeitura FROM public.obras WHERE id = _obra_id FOR UPDATE;
 IF v_prefeitura IS NULL OR NOT public.user_belongs_to_prefeitura(auth.uid(), v_prefeitura) THEN RAISE EXCEPTION 'Sem permissão para esta obra' USING ERRCODE = '42501'; END IF;
 IF jsonb_typeof(_itens) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Itens inválidos'; END IF;
 FOR v_item IN SELECT value FROM jsonb_array_elements(_itens) LOOP
  v_id := (v_item->>'id')::uuid;
  v_q := (v_item->>'quantidade_executada')::numeric;
  v_p := (v_item->>'valor_unitario_pago')::numeric;
  IF NOT EXISTS (SELECT 1 FROM public.obra_itens WHERE id = v_id AND obra_id = _obra_id) THEN RAISE EXCEPTION 'Item não pertence à obra'; END IF;
  UPDATE public.obra_itens SET quantidade_executada = v_q, valor_unitario_pago = v_p WHERE id = v_id AND obra_id = _obra_id;
 END LOOP;
END; $$;
REVOKE ALL ON FUNCTION public.salvar_execucao_itens(uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.salvar_execucao_itens(uuid, jsonb) TO authenticated;