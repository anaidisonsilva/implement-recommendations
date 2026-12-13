CREATE OR REPLACE FUNCTION public.atualizar_obra_por_medicoes()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_obra_id uuid := COALESCE(NEW.obra_id, OLD.obra_id);
BEGIN
  PERFORM id FROM public.obras WHERE id = v_obra_id FOR UPDATE;
  WITH totais AS (
    SELECT COALESCE(SUM(valor_medido), 0) AS valor_pago FROM public.obra_medicoes WHERE obra_id = v_obra_id
  ), ultima AS (
    SELECT percentual FROM public.obra_medicoes WHERE obra_id = v_obra_id ORDER BY data_medicao DESC, created_at DESC LIMIT 1
  )
  UPDATE public.obras SET valor_pago = (SELECT valor_pago FROM totais), percentual_execucao = COALESCE((SELECT percentual FROM ultima), 0) WHERE id = v_obra_id;
  RETURN COALESCE(NEW, OLD);
END;
$$;
CREATE OR REPLACE FUNCTION public.validar_descricao_medicao()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.descricao IS DISTINCT FROM OLD.descricao THEN
    NEW.descricao := regexp_replace(COALESCE(NEW.descricao, ''), '^\s+|\s+$', '', 'g');
    IF char_length(NEW.descricao) < 3 THEN
      RAISE EXCEPTION 'Descreva o que foi medido com pelo menos 3 caracteres.' USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER obra_medicoes_validar_descricao BEFORE INSERT OR UPDATE ON public.obra_medicoes FOR EACH ROW EXECUTE FUNCTION public.validar_descricao_medicao();