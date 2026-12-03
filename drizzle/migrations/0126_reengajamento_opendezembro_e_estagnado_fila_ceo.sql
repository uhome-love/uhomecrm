DO $mig$
DECLARE d text;
BEGIN
  -- 1) lead do funil
  d := pg_get_functiondef('public.reativar_lead_para_fila_ceo(uuid,text)'::regprocedure);
  IF position('opendezembro' in d) = 0 THEN
    d := replace(d, $q$v_tpl ILIKE '%open arvoredo%'$q$, $q$v_tpl ILIKE '%open arvoredo%' OR v_tpl ILIKE '%opendezembro%'$q$);
    d := replace(d, E'     AND v_lead.corretor_id IS NOT NULL THEN\n',
                    E'     AND v_lead.corretor_id IS NOT NULL\n     AND NOT public.lead_estagnado_vai_fila_ceo(p_lead_id) THEN\n');
    IF position('lead_estagnado_vai_fila_ceo' in d) = 0 THEN RAISE EXCEPTION 'patch 1 falhou'; END IF;
    EXECUTE d;
  END IF;

  -- 2) Base Única
  d := pg_get_functiondef('public.reativar_base_lead_para_fila_ceo(uuid,text)'::regprocedure);
  IF position('opendezembro' in d) = 0 THEN
    d := replace(d, $q$v_tpl ILIKE '%open arvoredo%'$q$, $q$v_tpl ILIKE '%open arvoredo%' OR v_tpl ILIKE '%opendezembro%'$q$);
    d := replace(d, E'         AND v_existing.motivo_descarte IS NULL THEN\n',
                    E'         AND v_existing.motivo_descarte IS NULL\n         AND NOT public.lead_estagnado_vai_fila_ceo(v_existing.id) THEN\n');
    IF position('lead_estagnado_vai_fila_ceo' in d) = 0 OR position('opendezembro' in d) = 0 THEN RAISE EXCEPTION 'patch 2 falhou'; END IF;
    EXECUTE d;
  END IF;

  -- 3) Oferta Ativa
  d := pg_get_functiondef('public.reativar_oferta_ativa_para_fila_ceo(uuid,text)'::regprocedure);
  IF position('opendezembro' in d) = 0 THEN
    d := replace(d, $q$  IF v_tpl ILIKE '%openbosque%'$q$,
      $q$  IF v_tpl ILIKE '%openarvoredo%' OR v_tpl ILIKE '%open_arvoredo%' OR v_tpl ILIKE '%open arvoredo%' OR v_tpl ILIKE '%opendezembro%' THEN
    v_empreend := 'Open Arvoredo';
    v_seg_id := v_seg_mcmv;
    v_foco_label := 'Open Arvoredo';
  ELSIF v_tpl ILIKE '%openbosque%'$q$);
    d := replace(d, E'         AND NOT v_is_lake THEN',
                    E'         AND NOT v_is_lake\n         AND NOT public.lead_estagnado_vai_fila_ceo(v_existing.id) THEN');
    IF position('lead_estagnado_vai_fila_ceo' in d) = 0 OR position('opendezembro' in d) = 0 THEN RAISE EXCEPTION 'patch 3 falhou'; END IF;
    EXECUTE d;
  END IF;
END
$mig$;