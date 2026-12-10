DO $mig$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.reativar_lead_para_fila_ceo(uuid,text)'::regprocedure);
  IF position('View 360' in d) = 0 THEN
    d := replace(d, $q$  IF v_tpl ILIKE '%openarvoredo%' OR v_tpl ILIKE '%open_arvoredo%' OR v_tpl ILIKE '%open arvoredo%' OR v_tpl ILIKE '%opendezembro%' THEN
    v_seg_id := v_seg_mcmv; v_empreend := 'Open Arvoredo';$q$,
    $q$  IF v_tpl ILIKE '%view360%' OR v_tpl ILIKE '%view 360%' OR v_tpl ILIKE '%view_360%' THEN
    v_seg_id := v_seg_mcmv; v_empreend := 'View 360'; v_foco_label := 'View 360';
  ELSIF v_tpl ILIKE '%openarvoredo%' OR v_tpl ILIKE '%open_arvoredo%' OR v_tpl ILIKE '%open arvoredo%' OR v_tpl ILIKE '%opendezembro%' THEN
    v_seg_id := v_seg_mcmv; v_empreend := 'Open Arvoredo';$q$);
    IF position('View 360' in d) = 0 THEN RAISE EXCEPTION 'view360 lead: padrao nao encontrado'; END IF;
    EXECUTE d;
  END IF;

  d := pg_get_functiondef('public.reativar_oferta_ativa_para_fila_ceo(uuid,text)'::regprocedure);
  IF position('View 360' in d) = 0 THEN
    d := replace(d, $q$  IF v_tpl ILIKE '%openarvoredo%' OR v_tpl ILIKE '%open_arvoredo%' OR v_tpl ILIKE '%open arvoredo%' OR v_tpl ILIKE '%opendezembro%' THEN
    v_empreend := 'Open Arvoredo';$q$,
    $q$  IF v_tpl ILIKE '%view360%' OR v_tpl ILIKE '%view 360%' OR v_tpl ILIKE '%view_360%' THEN
    v_empreend := 'View 360';
    v_seg_id := v_seg_mcmv;
    v_foco_label := 'View 360';
  ELSIF v_tpl ILIKE '%openarvoredo%' OR v_tpl ILIKE '%open_arvoredo%' OR v_tpl ILIKE '%open arvoredo%' OR v_tpl ILIKE '%opendezembro%' THEN
    v_empreend := 'Open Arvoredo';$q$);
    IF position('View 360' in d) = 0 THEN RAISE EXCEPTION 'view360 oa: padrao nao encontrado'; END IF;
    EXECUTE d;
  END IF;

  d := pg_get_functiondef('public.reativar_base_lead_para_fila_ceo(uuid,text)'::regprocedure);
  IF position('View 360' in d) = 0 THEN
    d := replace(d, $q$  IF v_tpl ILIKE '%openarvoredo%' OR v_tpl ILIKE '%open_arvoredo%' OR v_tpl ILIKE '%open arvoredo%' OR v_tpl ILIKE '%opendezembro%' THEN
    v_emp_txt := 'Open Arvoredo';$q$,
    $q$  IF v_tpl ILIKE '%view360%' OR v_tpl ILIKE '%view 360%' OR v_tpl ILIKE '%view_360%' THEN
    v_emp_txt := 'View 360';
  ELSIF v_tpl ILIKE '%openarvoredo%' OR v_tpl ILIKE '%open_arvoredo%' OR v_tpl ILIKE '%open arvoredo%' OR v_tpl ILIKE '%opendezembro%' THEN
    v_emp_txt := 'Open Arvoredo';$q$);
    IF position('View 360' in d) = 0 THEN RAISE EXCEPTION 'view360 base: padrao nao encontrado'; END IF;
    EXECUTE d;
  END IF;
END
$mig$;