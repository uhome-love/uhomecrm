DO $mig$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.reativar_lead_para_fila_ceo(uuid,text)'::regprocedure);
  IF position($q$v_empreend := COALESCE(NULLIF(trim(v_lead.empreendimento), ''), 'Lake Baikal')$q$ in d) > 0 THEN
    d := replace(d, $q$v_empreend := COALESCE(NULLIF(trim(v_lead.empreendimento), ''), 'Lake Baikal');$q$,
                    $q$v_empreend := 'Lake Baikal'; v_foco_label := 'Lake Baikal';$q$);
    EXECUTE d;
  END IF;

  d := pg_get_functiondef('public.reativar_oferta_ativa_para_fila_ceo(uuid,text)'::regprocedure);
  IF position(E'         AND NOT v_is_lake\n' in d) > 0 THEN
    d := replace(d, E'         AND NOT v_is_lake\n', '');
    EXECUTE d;
  END IF;
END
$mig$;