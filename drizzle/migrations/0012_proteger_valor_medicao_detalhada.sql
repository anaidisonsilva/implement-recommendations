CREATE OR REPLACE FUNCTION public.proteger_valor_medicao_detalhada() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 PERFORM id FROM public.obras WHERE id=OLD.obra_id FOR UPDATE;
 IF NEW.obra_id IS DISTINCT FROM OLD.obra_id THEN RAISE EXCEPTION 'Não é permitido mover uma medição para outra obra.'; END IF;
 IF NEW.valor_medido IS DISTINCT FROM OLD.valor_medido AND EXISTS(SELECT 1 FROM public.obra_medicao_itens WHERE medicao_id=OLD.id) THEN RAISE EXCEPTION 'O valor da medição deve corresponder aos itens pagos; não altere o valor global separadamente.'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER proteger_valor_medicao_detalhada BEFORE UPDATE ON public.obra_medicoes FOR EACH ROW EXECUTE FUNCTION public.proteger_valor_medicao_detalhada();