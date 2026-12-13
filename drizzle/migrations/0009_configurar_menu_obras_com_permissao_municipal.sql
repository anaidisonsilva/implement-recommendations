CREATE OR REPLACE FUNCTION public.configurar_menu_obras(_prefeitura_id uuid, _mostrar boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_super boolean; v_teste boolean;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'É necessário entrar no painel.' USING ERRCODE='42501'; END IF;
 IF _mostrar IS NULL THEN RAISE EXCEPTION 'Informe se o menu Obras deve aparecer.' USING ERRCODE='22023'; END IF;
 v_super := public.has_role(auth.uid(), 'super_admin');
 IF NOT v_super AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=auth.uid() AND prefeitura_id=_prefeitura_id AND role='prefeitura_admin') THEN
  RAISE EXCEPTION 'Você não tem permissão para alterar o menu desta prefeitura.' USING ERRCODE='42501';
 END IF;
 SELECT is_teste INTO v_teste FROM public.prefeituras WHERE id=_prefeitura_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Prefeitura não encontrada.' USING ERRCODE='P0002'; END IF;
 IF NOT v_super AND NOT v_teste AND EXISTS (SELECT 1 FROM public.faturas WHERE prefeitura_id=_prefeitura_id AND status IN ('PENDING','OVERDUE') AND data_vencimento < CURRENT_DATE - 10) THEN
  RAISE EXCEPTION 'Alteração bloqueada: há fatura vencida há mais de 10 dias. Regularize o faturamento para alterar o menu Obras.' USING ERRCODE='42501';
 END IF;
 UPDATE public.prefeituras SET mostrar_obras_publico=_mostrar WHERE id=_prefeitura_id;
 RETURN _mostrar;
END; $$;
REVOKE ALL ON FUNCTION public.configurar_menu_obras(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.configurar_menu_obras(uuid,boolean) TO authenticated;
COMMENT ON FUNCTION public.configurar_menu_obras(uuid,boolean) IS 'Altera exclusivamente o menu público Obras, com autorização municipal e bloqueio financeiro.';