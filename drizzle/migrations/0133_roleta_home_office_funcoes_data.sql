INSERT INTO public.roleta_config (chave, valor, descricao) VALUES
 ('home_office_inicio','2026-12-19','Recesso home office: primeiro dia (BRT)'),
 ('home_office_fim','2027-01-03','Recesso home office: último dia (BRT)'),
 ('home_office_retomada_fim','2027-01-10','Retomada: até este dia não cobra 2 visitas da semana anterior/atual'),
 ('home_office_auto_aprovar','true','Recesso home office: aprova credenciamento automaticamente')
ON CONFLICT (chave) DO NOTHING;

CREATE OR REPLACE FUNCTION public.roleta_home_office_ativo(p_data date DEFAULT ((now() AT TIME ZONE 'America/Sao_Paulo')::date))
 RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_ini date; v_fim date;
BEGIN
  v_ini := (SELECT valor FROM public.roleta_config WHERE chave = 'home_office_inicio')::date;
  v_fim := (SELECT valor FROM public.roleta_config WHERE chave = 'home_office_fim')::date;
  IF p_data IS NULL OR v_ini IS NULL OR v_fim IS NULL OR v_ini > v_fim THEN RETURN false; END IF;
  RETURN p_data BETWEEN v_ini AND v_fim;
EXCEPTION WHEN OTHERS THEN RETURN false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.roleta_home_office_retomada(p_data date DEFAULT ((now() AT TIME ZONE 'America/Sao_Paulo')::date))
 RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_ini date; v_fim date; v_ret date;
BEGIN
  v_ini := (SELECT valor FROM public.roleta_config WHERE chave = 'home_office_inicio')::date;
  v_fim := (SELECT valor FROM public.roleta_config WHERE chave = 'home_office_fim')::date;
  v_ret := (SELECT valor FROM public.roleta_config WHERE chave = 'home_office_retomada_fim')::date;
  IF p_data IS NULL OR v_ini IS NULL OR v_fim IS NULL OR v_ret IS NULL OR v_ini > v_fim OR v_ret <= v_fim THEN RETURN false; END IF;
  RETURN p_data > v_fim AND p_data <= v_ret;
EXCEPTION WHEN OTHERS THEN RETURN false;
END;
$function$;