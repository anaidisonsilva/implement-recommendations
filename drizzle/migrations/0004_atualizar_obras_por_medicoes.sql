CREATE OR REPLACE FUNCTION public.atualizar_obra_por_medicoes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_obra_id uuid := COALESCE(NEW.obra_id, OLD.obra_id);
BEGIN
  WITH totais AS (
    SELECT COALESCE(SUM(valor_medido), 0) AS valor_pago
    FROM public.obra_medicoes
    WHERE obra_id = v_obra_id
  ), ultima AS (
    SELECT percentual
    FROM public.obra_medicoes
    WHERE obra_id = v_obra_id
    ORDER BY data_medicao DESC, created_at DESC
    LIMIT 1
  )
  UPDATE public.obras
  SET valor_pago = (SELECT valor_pago FROM totais),
      percentual_execucao = COALESCE((SELECT percentual FROM ultima), 0)
  WHERE id = v_obra_id;

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER obra_medicoes_atualiza_obra
AFTER INSERT OR UPDATE OR DELETE ON public.obra_medicoes
FOR EACH ROW EXECUTE FUNCTION public.atualizar_obra_por_medicoes();

CREATE TRIGGER obra_medicoes_audit
AFTER INSERT OR UPDATE OR DELETE ON public.obra_medicoes
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

WITH totais AS (
  SELECT obra_id, SUM(valor_medido) AS valor_pago
  FROM public.obra_medicoes
  GROUP BY obra_id
), ultimas AS (
  SELECT DISTINCT ON (obra_id) obra_id, percentual
  FROM public.obra_medicoes
  ORDER BY obra_id, data_medicao DESC, created_at DESC
)
UPDATE public.obras o
SET valor_pago = t.valor_pago,
    percentual_execucao = u.percentual
FROM totais t
JOIN ultimas u ON u.obra_id = t.obra_id
WHERE o.id = t.obra_id;