CREATE TABLE public.obra_medicao_itens (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), medicao_id uuid NOT NULL REFERENCES public.obra_medicoes(id) ON DELETE CASCADE, item_id uuid NOT NULL REFERENCES public.obra_itens(id) ON DELETE RESTRICT, quantidade numeric NOT NULL CHECK(quantidade > 0 AND quantidade < 1e12), preco_pago numeric NOT NULL CHECK(preco_pago >= 0 AND preco_pago < 1e12), total_pago numeric GENERATED ALWAYS AS (round(quantidade * preco_pago,2)) STORED, UNIQUE(medicao_id,item_id));
CREATE INDEX obra_medicao_itens_item_idx ON public.obra_medicao_itens(item_id);
GRANT SELECT ON public.obra_medicao_itens TO anon,authenticated;
GRANT ALL ON public.obra_medicao_itens TO service_role;
ALTER TABLE public.obra_medicao_itens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Consulta pública de itens das medições" ON public.obra_medicao_itens FOR SELECT USING(true);
CREATE OR REPLACE FUNCTION public.salvar_medicao_itens(_obra_id uuid,_medicao_id uuid,_data date,_percentual integer,_descricao text,_foto text,_itens jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_pref uuid; v_id uuid; v_total numeric; v_antigo numeric; v_item jsonb;
BEGIN
 SELECT prefeitura_id INTO v_pref FROM public.obras WHERE id=_obra_id FOR UPDATE;
 IF auth.uid() IS NULL OR v_pref IS NULL OR NOT public.user_belongs_to_prefeitura(auth.uid(),v_pref) THEN RAISE EXCEPTION 'Sem permissão para esta obra' USING ERRCODE='42501'; END IF;
 IF jsonb_typeof(_itens) IS DISTINCT FROM 'array' OR jsonb_array_length(_itens)=0 THEN RAISE EXCEPTION 'Informe ao menos um item pago nesta medição.'; END IF;
 IF (SELECT count(*) FROM jsonb_array_elements(_itens)) <> (SELECT count(DISTINCT x->>'item_id') FROM jsonb_array_elements(_itens) x) THEN RAISE EXCEPTION 'Item repetido na medição.'; END IF;
 FOR v_item IN SELECT value FROM jsonb_array_elements(_itens) LOOP
 IF NOT EXISTS(SELECT 1 FROM public.obra_itens WHERE id=(v_item->>'item_id')::uuid AND obra_id=_obra_id) THEN RAISE EXCEPTION 'Item não pertence à obra'; END IF;
 IF (v_item->>'quantidade') IS NULL OR (v_item->>'preco_pago') IS NULL OR NOT ((v_item->>'quantidade')::numeric > 0 AND (v_item->>'quantidade')::numeric < 1e12 AND (v_item->>'preco_pago')::numeric >= 0 AND (v_item->>'preco_pago')::numeric < 1e12) THEN RAISE EXCEPTION 'Quantidade ou preço inválido'; END IF;
 END LOOP;
 SELECT sum(round((x->>'quantidade')::numeric*(x->>'preco_pago')::numeric,2)) INTO v_total FROM jsonb_array_elements(_itens) x;
 IF _medicao_id IS NULL THEN
 IF _data IS NULL OR _percentual IS NULL OR _percentual NOT BETWEEN 0 AND 100 THEN RAISE EXCEPTION 'Informe data e percentual entre 0 e 100.'; END IF;
 INSERT INTO public.obra_medicoes(obra_id,data_medicao,percentual,valor_medido,descricao,foto_url,created_by) VALUES(_obra_id,_data,_percentual,v_total,_descricao,NULLIF(_foto,''),auth.uid()) RETURNING id INTO v_id;
 ELSE
 SELECT id,valor_medido INTO v_id,v_antigo FROM public.obra_medicoes WHERE id=_medicao_id AND obra_id=_obra_id;
 IF v_id IS NULL THEN RAISE EXCEPTION 'Medição não pertence à obra'; END IF;
 IF v_total <> v_antigo THEN RAISE EXCEPTION 'A soma dos itens (%) deve coincidir com o valor registrado da medição (%).',v_total,v_antigo; END IF;
 DELETE FROM public.obra_medicao_itens WHERE medicao_id=v_id;
 END IF;
 INSERT INTO public.obra_medicao_itens(medicao_id,item_id,quantidade,preco_pago) SELECT v_id,(x->>'item_id')::uuid,(x->>'quantidade')::numeric,(x->>'preco_pago')::numeric FROM jsonb_array_elements(_itens) x;
 UPDATE public.obras SET updated_at=now() WHERE id=_obra_id;
 RETURN v_id;
END; $$;
REVOKE ALL ON FUNCTION public.salvar_medicao_itens(uuid,uuid,date,integer,text,text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.salvar_medicao_itens(uuid,uuid,date,integer,text,text,jsonb) TO authenticated;
CREATE OR REPLACE FUNCTION public.proteger_itens_com_medicao() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 PERFORM id FROM public.obras WHERE id=OLD.obra_id FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.obra_medicao_itens WHERE item_id=OLD.id) AND (NEW.quantidade_executada IS DISTINCT FROM OLD.quantidade_executada OR NEW.valor_unitario_pago IS DISTINCT FROM OLD.valor_unitario_pago) THEN RAISE EXCEPTION 'Este item tem execução calculada pelas medições. Altere os itens da medição.'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER proteger_itens_com_medicao BEFORE UPDATE ON public.obra_itens FOR EACH ROW EXECUTE FUNCTION public.proteger_itens_com_medicao();