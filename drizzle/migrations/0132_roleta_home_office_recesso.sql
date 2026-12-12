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

CREATE OR REPLACE FUNCTION public.roleta_apto_janela(p_auth_user_id uuid, p_janela text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_seg_atual date;
  v_domingo boolean;
BEGIN
  IF NOT public.roleta_crm_gate_ativo() THEN RETURN true; END IF;
  IF NOT public.roleta_crm_apto(p_auth_user_id) THEN RETURN false; END IF;
  IF public.roleta_home_office_ativo(v_hoje) THEN RETURN true; END IF;
  v_seg_atual := v_hoje - ((EXTRACT(ISODOW FROM v_hoje)::int) - 1);
  v_domingo := EXTRACT(ISODOW FROM v_hoje) = 7;

  IF v_domingo AND COALESCE(p_janela,'') IN ('dia_todo','domingo','') THEN
    -- Domingo: 2 visitas realizadas de segunda a sábado
    RETURN public.roleta_visitas_realizadas_periodo(p_auth_user_id, v_seg_atual, v_hoje - 1) >= public.roleta_visitas_meta();
  END IF;

  IF COALESCE(p_janela,'') = 'noturna' AND NOT public.roleta_tem_visita_hoje(p_auth_user_id) THEN
    RETURN false;
  END IF;

  IF public.roleta_visitas_gate_ativo() AND NOT public.roleta_home_office_retomada(v_hoje)
     AND public.roleta_visitas_realizadas_periodo(p_auth_user_id, v_seg_atual - 7, v_seg_atual - 1) < public.roleta_visitas_meta()
     AND public.roleta_visitas_realizadas_periodo(p_auth_user_id, v_seg_atual, v_hoje) < public.roleta_visitas_meta() THEN
    RETURN false;
  END IF;
  RETURN true;
EXCEPTION WHEN OTHERS THEN
  RETURN true;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.roleta_motivo_bloqueio(p_auth_user_id uuid, p_janela text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
DECLARE
  v_limite_vermelhos INTEGER; v_so_noturna BOOLEAN; v_limite_descartes INTEGER; v_descartes_mes INTEGER;
  v_desbloqueio BOOLEAN; v_vermelhos INTEGER; v_noturna_exige BOOLEAN; v_profile_id UUID;
  v_today DATE := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_seg DATE; v_manha BOOLEAN := TRUE; v_tarde BOOLEAN := TRUE;
  v_gate BOOLEAN := public.roleta_crm_gate_ativo();
  v_saude JSONB; v_min NUMERIC; v_meta INT := public.roleta_visitas_meta(); v_vis NUMERIC; v_vis_atual NUMERIC;
BEGIN
  v_seg := v_today - ((EXTRACT(ISODOW FROM v_today)::int) - 1);
  SELECT COALESCE((SELECT valor::INTEGER FROM public.roleta_config WHERE chave = 'limite_leads_desatualizados'), 10) INTO v_limite_vermelhos;
  SELECT COALESCE((SELECT valor::BOOLEAN FROM public.roleta_config WHERE chave = 'limite_vermelhos_apenas_noturna'), true) INTO v_so_noturna;
  SELECT COALESCE((SELECT valor::INTEGER FROM public.roleta_config WHERE chave = 'limite_descartes_mes'), 100) INTO v_limite_descartes;
  SELECT COALESCE((SELECT valor::BOOLEAN FROM public.roleta_config WHERE chave = 'noturna_exige_manha_tarde'), true) INTO v_noturna_exige;
  SELECT COUNT(*)::INTEGER INTO v_descartes_mes
  FROM public.pipeline_leads pl JOIN public.pipeline_stages ps ON ps.id = pl.stage_id
  WHERE pl.corretor_id = ANY(public.resolve_corretor_scope_ids(p_auth_user_id))
    AND COALESCE(ps.tipo::text, '') = 'descarte'
    AND pl.stage_changed_at >= date_trunc('month', CURRENT_DATE)
    AND pl.stage_changed_at < date_trunc('month', CURRENT_DATE) + INTERVAL '1 month';
  SELECT EXISTS (SELECT 1 FROM public.roleta_desbloqueios WHERE corretor_id = p_auth_user_id AND mes = to_char(CURRENT_DATE, 'YYYY-MM')) INTO v_desbloqueio;
  IF v_descartes_mes >= v_limite_descartes AND NOT v_desbloqueio AND NOT public.roleta_home_office_ativo(v_today) THEN
    RETURN jsonb_build_object('bloqueado', true, 'codigo', 'descartes', 'titulo', 'Teto de descartes do mês atingido',
      'texto', format('Você descartou %s leads este mês (limite: %s). A liberação depende do seu gestor; o contador zera no início do próximo mês.', v_descartes_mes, v_limite_descartes),
      'descartes_mes', v_descartes_mes, 'limite_descartes', v_limite_descartes);
  END IF;

  IF v_gate THEN
    IF NOT public.roleta_crm_apto(p_auth_user_id) THEN
      v_saude := public.crm_saude_corretor(p_auth_user_id);
      v_min := public.roleta_crm_minimo_pct();
      RETURN jsonb_build_object('bloqueado', true, 'codigo', 'crm', 'titulo', 'Sua Roleta está temporariamente bloqueada',
        'texto', format('Seu CRM está em %s%% e o mínimo exigido é %s%%. Atualize seus clientes (%s precisam de atualização). Ao chegar a %s%%, você recupera o acesso e precisa se credenciar novamente no próximo horário disponível.',
                        to_char(round((v_saude->>'pct')::numeric,1),'FM990D0'), v_min::text, COALESCE(v_saude->>'a_atualizar','0'), v_min::text),
        'pct', round((v_saude->>'pct')::numeric,1), 'minimo', v_min, 'a_atualizar', v_saude->'a_atualizar');
    END IF;
    IF public.roleta_home_office_ativo(v_today) THEN
      RETURN jsonb_build_object('bloqueado', false, 'codigo', 'ok', 'titulo', 'Elegível', 'texto', 'Você está apto a se credenciar.');
    END IF;
    IF EXTRACT(ISODOW FROM v_today) = 7 AND COALESCE(p_janela,'') IN ('dia_todo','domingo','') THEN
      v_vis := public.roleta_visitas_realizadas_periodo(p_auth_user_id, v_seg, v_today - 1);
      IF v_vis < v_meta THEN
        RETURN jsonb_build_object('bloqueado', true, 'codigo', 'visitas_semana', 'titulo', 'Visitas da semana insuficientes',
          'texto', format('A Roleta de domingo exige %s visitas realizadas de segunda a sábado. Você tem %s.', v_meta, public.roleta_fmt_visitas(v_vis)),
          'visitas', v_vis, 'meta', v_meta);
      END IF;
      RETURN jsonb_build_object('bloqueado', false, 'codigo', 'ok', 'titulo', 'Elegível', 'texto', 'Você está apto a se credenciar.');
    END IF;
    IF COALESCE(p_janela,'') = 'noturna' AND NOT public.roleta_tem_visita_hoje(p_auth_user_id) THEN
      RETURN jsonb_build_object('bloqueado', true, 'codigo', 'sem_visita_hoje', 'titulo', 'Sem visita hoje',
        'texto', 'Para a Roleta da noite você precisa de 1 visita marcada ou realizada hoje.');
    END IF;
    IF public.roleta_visitas_gate_ativo() AND NOT public.roleta_home_office_retomada(v_today) THEN
      v_vis := public.roleta_visitas_realizadas_periodo(p_auth_user_id, v_seg - 7, v_seg - 1);
      v_vis_atual := public.roleta_visitas_realizadas_periodo(p_auth_user_id, v_seg, v_today);
      IF v_vis < v_meta AND v_vis_atual < v_meta THEN
        RETURN jsonb_build_object('bloqueado', true, 'codigo', 'visitas_semana', 'titulo', 'Meta de visitas da semana anterior',
          'texto', format('A Roleta exige %s visitas realizadas na semana anterior. Você teve %s. Esta semana você tem %s: ao completar %s, libera na hora (com CRM em dia). Visita em parceria conta 0,5.', v_meta, public.roleta_fmt_visitas(v_vis), public.roleta_fmt_visitas(v_vis_atual), v_meta),
          'visitas', v_vis, 'visitas_atual', v_vis_atual, 'meta', v_meta);
      END IF;
    END IF;
    RETURN jsonb_build_object('bloqueado', false, 'codigo', 'ok', 'titulo', 'Elegível', 'texto', 'Você está apto a se credenciar.');
  END IF;

  IF (NOT v_so_noturna) OR COALESCE(p_janela, '') = 'noturna' THEN
    v_vermelhos := public.contar_leads_vermelhos(p_auth_user_id);
    IF v_vermelhos > v_limite_vermelhos THEN
      RETURN jsonb_build_object('bloqueado', true, 'codigo', 'vermelhos', 'titulo', 'Leads vermelhos acima do limite',
        'texto', format('Você tem %s leads vermelhos (limite: %s). Atualize pelo menos %s para liberar.', v_vermelhos, v_limite_vermelhos, v_vermelhos - v_limite_vermelhos),
        'vermelhos', v_vermelhos, 'limite_vermelhos', v_limite_vermelhos);
    END IF;
  END IF;
  IF COALESCE(p_janela, '') = 'noturna' THEN
    IF NOT public.roleta_tem_visita_hoje(p_auth_user_id) THEN
      RETURN jsonb_build_object('bloqueado', true, 'codigo', 'sem_visita_hoje', 'titulo', 'Sem visita registrada hoje',
        'texto', 'A roleta noturna exige uma visita marcada ou realizada registrada hoje no pipeline.');
    END IF;
    IF v_noturna_exige THEN
      SELECT p.id INTO v_profile_id FROM public.profiles p WHERE p.user_id = p_auth_user_id;
      SELECT
        EXISTS(SELECT 1 FROM public.roleta_presencas rp WHERE rp.corretor_id = v_profile_id AND rp.data = v_today AND rp.turno = 'manha' AND rp.status IN ('na_empresa','saiu')),
        EXISTS(SELECT 1 FROM public.roleta_presencas rp WHERE rp.corretor_id = v_profile_id AND rp.data = v_today AND rp.turno = 'tarde' AND rp.status IN ('na_empresa','saiu'))
      INTO v_manha, v_tarde;
      IF NOT (v_manha AND v_tarde) THEN
        RETURN jsonb_build_object('bloqueado', true, 'codigo', 'presenca', 'titulo', 'Presença do dia não validada',
          'texto', format('A noturna libera após o gestor confirmar sua presença na manhã (%s) e na tarde (%s).',
                          CASE WHEN v_manha THEN 'ok' ELSE 'pendente' END, CASE WHEN v_tarde THEN 'ok' ELSE 'pendente' END),
          'presente_manha', v_manha, 'presente_tarde', v_tarde);
      END IF;
    END IF;
  END IF;
  RETURN jsonb_build_object('bloqueado', false, 'codigo', 'ok', 'titulo', 'Elegível', 'texto', 'Você está apto a se credenciar.');
END;
$function$
;

DROP FUNCTION IF EXISTS public.roleta_home_office_ativo(date);
DROP FUNCTION IF EXISTS public.roleta_home_office_retomada(date);
DELETE FROM public.roleta_config WHERE chave IN ('home_office_inicio','home_office_fim','home_office_retomada_fim','home_office_auto_aprovar');

CREATE OR REPLACE FUNCTION public.corretor_pode_entrar_roleta(p_corretor_id uuid, p_janela text DEFAULT NULL::text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
DECLARE
  v_vermelhos INTEGER; v_limite_vermelhos INTEGER; v_so_noturna BOOLEAN;
  v_limite_descartes INTEGER; v_descartes_mes INTEGER; v_desbloqueio BOOLEAN;
BEGIN
  SELECT COALESCE((SELECT valor::INTEGER FROM public.roleta_config WHERE chave = 'limite_leads_desatualizados'), 10) INTO v_limite_vermelhos;
  SELECT COALESCE((SELECT valor::BOOLEAN FROM public.roleta_config WHERE chave = 'limite_vermelhos_apenas_noturna'), true) INTO v_so_noturna;
  SELECT COALESCE((SELECT valor::INTEGER FROM public.roleta_config WHERE chave = 'limite_descartes_mes'), 100) INTO v_limite_descartes;
  v_descartes_mes := public.roleta_descartes_mes(p_corretor_id);
  SELECT EXISTS (SELECT 1 FROM public.roleta_desbloqueios WHERE corretor_id = p_corretor_id AND mes = to_char(CURRENT_DATE, 'YYYY-MM')) INTO v_desbloqueio;
  IF v_descartes_mes >= v_limite_descartes AND NOT v_desbloqueio AND NOT public.roleta_home_office_ativo() THEN RETURN FALSE; END IF;

  IF public.roleta_crm_gate_ativo() THEN
    RETURN public.roleta_apto_janela(p_corretor_id, p_janela);
  END IF;

  IF (NOT v_so_noturna) OR COALESCE(p_janela, '') = 'noturna' THEN
    v_vermelhos := public.contar_leads_vermelhos(p_corretor_id);
    IF v_vermelhos > v_limite_vermelhos THEN RETURN FALSE; END IF;
  END IF;
  RETURN TRUE;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.corretor_pode_entrar_roleta_noturna(p_corretor_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.corretor_pode_entrar_roleta(p_corretor_id, 'noturna') THEN RETURN FALSE; END IF;
  IF public.roleta_home_office_ativo() THEN RETURN TRUE; END IF;
  RETURN public.roleta_tem_visita_hoje(p_corretor_id);
END;
$function$
;

CREATE OR REPLACE FUNCTION public.elegivel_roleta_domingo(p_corretor_id uuid, p_domingo date)
 RETURNS TABLE(elegivel boolean, presencas_semana integer, visitas_semana integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_seg date := p_domingo - 6;
  v_sab date := p_domingo - 1;
  v_pres int; v_vis numeric; v_user uuid;
BEGIN
  -- Semana = segunda a domingo (inclui o próprio domingo): visita feita no domingo conta para a semana atual.
  SELECT COUNT(DISTINCT (data, turno))::int INTO v_pres FROM public.roleta_presencas
   WHERE corretor_id = p_corretor_id AND data BETWEEN v_seg AND v_sab AND turno IN ('manha','tarde') AND status = 'na_empresa';
  SELECT user_id INTO v_user FROM public.profiles WHERE id = p_corretor_id;
  v_vis := COALESCE(public.roleta_visitas_realizadas_periodo(COALESCE(v_user, p_corretor_id), v_seg, p_domingo), 0);
  presencas_semana := COALESCE(v_pres, 0);
  visitas_semana   := floor(v_vis)::int;
  IF public.roleta_home_office_ativo(p_domingo) THEN
    elegivel := COALESCE(public.roleta_crm_apto(COALESCE(v_user, p_corretor_id)), false);
  ELSIF public.roleta_crm_gate_ativo() THEN
    elegivel := v_vis >= public.roleta_visitas_meta();
  ELSE
    elegivel := presencas_semana >= 4 AND v_vis >= 2;
  END IF;
  RETURN NEXT;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.get_elegibilidade_roleta(p_corretor_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_vermelhos             INTEGER;
  v_pode_base             BOOLEAN;
  v_pode_noturna_gate     BOOLEAN;
  v_tem_visita_hoje       BOOLEAN;
  v_pode_roleta_noturna   BOOLEAN;
  v_descartes_mes         INTEGER;
  v_bloqueado_descarte    BOOLEAN;
  v_visitas_semana        INTEGER;
  v_pode_domingo          BOOLEAN;
  v_limite_leads          INTEGER;
  v_limite_descartes      INTEGER;
  v_so_noturna            BOOLEAN;
  v_visitas_min_domingo   INTEGER;
  v_presencas_min_domingo INTEGER;
  v_monday_date           DATE;
  v_saturday_date         DATE;
  v_today_brt             DATE;
  v_profile_id            UUID;
  v_desbloqueio_manual    BOOLEAN;
  v_presente_manha        BOOLEAN;
  v_presente_tarde        BOOLEAN;
  v_presencas_semana      INTEGER;
  v_noturna_exige         BOOLEAN;
  v_leads_json            JSON;
  v_home_office           BOOLEAN;
  v_ho_apto               BOOLEAN;
BEGIN
  v_vermelhos := public.contar_leads_vermelhos(p_corretor_id);

  SELECT COALESCE((SELECT valor::INTEGER FROM public.roleta_config WHERE chave = 'limite_leads_desatualizados'), 10)
    INTO v_limite_leads;
  SELECT COALESCE((SELECT valor::INTEGER FROM public.roleta_config WHERE chave = 'limite_descartes_mes'), 100)
    INTO v_limite_descartes;
  SELECT COALESCE((SELECT valor::BOOLEAN FROM public.roleta_config WHERE chave = 'limite_vermelhos_apenas_noturna'), true)
    INTO v_so_noturna;
  SELECT COALESCE((SELECT valor::INTEGER FROM public.roleta_config WHERE chave = 'visitas_minimas_domingo'), 2)
    INTO v_visitas_min_domingo;
  SELECT COALESCE((SELECT valor::INTEGER FROM public.roleta_config WHERE chave = 'presencas_minimas_domingo'), 4)
    INTO v_presencas_min_domingo;
  SELECT COALESCE((SELECT valor::BOOLEAN FROM public.roleta_config WHERE chave = 'noturna_exige_manha_tarde'), true)
    INTO v_noturna_exige;

  SELECT p.id INTO v_profile_id
  FROM public.profiles p
  WHERE p.user_id = p_corretor_id
  LIMIT 1;

  v_descartes_mes := public.roleta_descartes_mes(p_corretor_id);

  SELECT EXISTS (
    SELECT 1 FROM public.roleta_desbloqueios
    WHERE corretor_id = p_corretor_id
      AND mes = to_char(CURRENT_DATE, 'YYYY-MM')
  ) INTO v_desbloqueio_manual;

  v_bloqueado_descarte := v_descartes_mes >= v_limite_descartes AND NOT v_desbloqueio_manual;

  v_pode_base := NOT v_bloqueado_descarte AND (v_so_noturna OR v_vermelhos <= v_limite_leads);
  v_pode_noturna_gate := NOT v_bloqueado_descarte AND v_vermelhos <= v_limite_leads;

  v_today_brt := (now() AT TIME ZONE 'America/Sao_Paulo')::date;

  SELECT EXISTS (
    SELECT 1
    FROM public.pipeline_atividades pa
    WHERE pa.responsavel_id = p_corretor_id
      AND pa.tipo IN ('visita_agendada', 'visita_realizada')
      AND (pa.created_at AT TIME ZONE 'America/Sao_Paulo')::date = v_today_brt
    UNION ALL
    SELECT 1
    FROM public.visitas v
    WHERE v.corretor_id IN (p_corretor_id, v_profile_id)
      AND v.data_visita >= v_today_brt
      AND v.status IN ('marcada','confirmada','reagendada','realizada')
    LIMIT 1
  ) INTO v_tem_visita_hoje;

  SELECT
    EXISTS(SELECT 1 FROM public.roleta_presencas rp
            WHERE rp.corretor_id = v_profile_id
              AND rp.data = v_today_brt
              AND rp.turno = 'manha'
              AND rp.status IN ('na_empresa','saiu')),
    EXISTS(SELECT 1 FROM public.roleta_presencas rp
            WHERE rp.corretor_id = v_profile_id
              AND rp.data = v_today_brt
              AND rp.turno = 'tarde'
              AND rp.status IN ('na_empresa','saiu'))
  INTO v_presente_manha, v_presente_tarde;

  v_pode_roleta_noturna := v_pode_noturna_gate
    AND v_tem_visita_hoje
    AND (
      NOT v_noturna_exige
      OR (v_presente_manha AND v_presente_tarde)
    );

  v_monday_date := v_today_brt - ((EXTRACT(DOW FROM v_today_brt)::INTEGER + 6) % 7);
  v_saturday_date := v_monday_date + 5;

  SELECT COUNT(*)::INTEGER INTO v_visitas_semana
  FROM public.visitas v
  WHERE v.corretor_id IN (p_corretor_id, v_profile_id)
    AND v.status = 'realizada'
    AND v.data_visita >= v_monday_date
    AND v.data_visita <= v_saturday_date;

  SELECT COUNT(DISTINCT rp.data)::INTEGER INTO v_presencas_semana
  FROM public.roleta_presencas rp
  WHERE rp.corretor_id = v_profile_id
    AND rp.data >= v_monday_date
    AND rp.data <= v_saturday_date
    AND rp.status IN ('na_empresa','saiu');

  v_pode_domingo := v_pode_base
    AND v_visitas_semana >= v_visitas_min_domingo
    AND v_presencas_semana >= v_presencas_min_domingo;

  v_home_office := public.roleta_home_office_ativo(v_today_brt);
  IF v_home_office THEN
    v_ho_apto := COALESCE(public.roleta_crm_apto(p_corretor_id), false);
    v_bloqueado_descarte := false;
    v_pode_base := v_ho_apto;
    v_pode_roleta_noturna := v_ho_apto;
    v_pode_domingo := v_ho_apto;
  END IF;

  SELECT COALESCE(json_agg(x ORDER BY x.dias_sem_tarefa DESC), '[]'::json) INTO v_leads_json
  FROM (
    SELECT pl.id,
           pl.nome,
           COALESCE(ps.nome, ps.tipo::text, '') AS stage,
           GREATEST(0, EXTRACT(EPOCH FROM (now() - COALESCE(pl.ultimo_toque_at, pl.distribuido_em, pl.aceito_em, pl.created_at)))/86400)::INTEGER AS dias_sem_tarefa
    FROM public.pipeline_leads pl
    JOIN public.pipeline_stages ps ON ps.id = pl.stage_id
    WHERE pl.corretor_id = ANY(public.resolve_corretor_scope_ids(p_corretor_id))
      AND COALESCE(pl.arquivado, false) = false
      AND COALESCE(ps.tipo::text, '') NOT IN ('descarte', 'convertido', 'venda', 'caiu')
      AND public.lead_saude_acao(pl.id, 
            pl.ultimo_toque_at,
            COALESCE(pl.distribuido_em, pl.aceito_em, pl.created_at),
            ps.tipo::text
          ) = 'vermelho'
    ORDER BY COALESCE(pl.ultimo_toque_at, pl.distribuido_em, pl.aceito_em, pl.created_at) ASC
    LIMIT 10
  ) x;

  RETURN json_build_object(
    'leads_desatualizados', v_vermelhos,
    'limite_bloqueio', v_limite_leads,
    'faltam_para_bloquear', GREATEST(0, v_limite_leads - v_vermelhos),
    'limite_vermelhos_apenas_noturna', v_so_noturna,
    'pode_entrar_roleta', v_pode_base,
    'tem_visita_hoje', v_tem_visita_hoje,
    'pode_roleta_noturna', v_pode_roleta_noturna,
    'pode_roleta_manha', v_pode_base,
    'pode_roleta_tarde', v_pode_base,
    'descartes_mes', v_descartes_mes,
    'limite_descartes', v_limite_descartes,
    'bloqueado_descarte', v_bloqueado_descarte,
    'desbloqueio_manual', v_desbloqueio_manual,
    'visitas_semana', v_visitas_semana,
    'pode_domingo', v_pode_domingo,
    'visitas_min_domingo', v_visitas_min_domingo,
    'presente_manha_hoje', v_presente_manha,
    'presente_tarde_hoje', v_presente_tarde,
    'presencas_semana', v_presencas_semana,
    'presencas_minimas_domingo', v_presencas_min_domingo,
    'noturna_exige_manha_tarde', v_noturna_exige,
    'leads_para_atualizar', v_leads_json,
    'home_office', v_home_office,
    'home_office_fim', (SELECT valor FROM public.roleta_config WHERE chave = 'home_office_fim')
  );
END;
$function$
;

CREATE OR REPLACE FUNCTION public.credenciar_por_alocacao(p_janela text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_auth_user_id uuid := auth.uid();
  v_profile_id uuid;
  v_pode boolean;
  v_alocacao uuid[];
  v_segmentos uuid[];
  v_seg1 uuid;
  v_seg2 uuid;
  v_cred_id uuid;
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_status_ant text;
  v_seg uuid;
BEGIN
  IF NOT public.roleta_janela_cred_aberta(p_janela) THEN
    RETURN json_build_object('success', false, 'error', public.roleta_janela_cred_msg(p_janela));
  END IF;
  IF v_auth_user_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  SELECT id INTO v_profile_id FROM profiles WHERE user_id = v_auth_user_id;
  IF v_profile_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Profile não encontrado');
  END IF;

  v_pode := corretor_pode_entrar_roleta(v_auth_user_id, p_janela);
  IF NOT v_pode THEN
    RETURN json_build_object('success', false, 'error',
      COALESCE(public.roleta_motivo_bloqueio(v_auth_user_id, p_janela)->>'texto', 'Você está bloqueado para esta janela.'), 'motivo', public.roleta_motivo_bloqueio(v_auth_user_id, p_janela));
  END IF;

  SELECT empreendimentos INTO v_alocacao
  FROM corretor_alocacao WHERE user_id = v_auth_user_id;

  IF v_alocacao IS NULL OR array_length(v_alocacao, 1) IS NULL THEN
    RETURN json_build_object('success', false, 'error',
      'Você ainda não tem empreendimentos alocados. Fale com seu gestor.');
  END IF;

  SELECT array_agg(DISTINCT ec.segmento_id)
    INTO v_segmentos
  FROM empreendimentos_canonicos ec
  WHERE ec.id = ANY(v_alocacao)
    AND ec.segmento_id IS NOT NULL;

  IF v_segmentos IS NULL OR array_length(v_segmentos, 1) IS NULL THEN
    RETURN json_build_object('success', false, 'error',
      'Nenhum segmento identificado nos empreendimentos alocados. Fale com seu gestor.');
  END IF;

  v_seg1 := v_segmentos[1];
  IF array_length(v_segmentos, 1) >= 2 THEN v_seg2 := v_segmentos[2]; END IF;

  IF public.roleta_home_office_ativo(v_hoje)
     AND COALESCE((SELECT lower(valor) FROM roleta_config WHERE chave = 'home_office_auto_aprovar'), 'false') = 'true' THEN
    SELECT status INTO v_status_ant FROM roleta_credenciamentos
     WHERE corretor_id = v_profile_id AND data = v_hoje AND janela = p_janela;
    IF v_status_ant IS DISTINCT FROM 'recusado' THEN
      INSERT INTO roleta_credenciamentos (
        corretor_id, auth_user_id, data, janela,
        segmento_1_id, segmento_2_id, status, aprovado_por, aprovado_em
      ) VALUES (
        v_profile_id, v_auth_user_id, v_hoje, p_janela,
        v_seg1, v_seg2, 'aprovado', NULL, now()
      )
      ON CONFLICT (corretor_id, data, janela)
      DO UPDATE SET
        segmento_1_id = EXCLUDED.segmento_1_id,
        segmento_2_id = EXCLUDED.segmento_2_id,
        status = 'aprovado',
        aprovado_por = CASE WHEN roleta_credenciamentos.status = 'aprovado' THEN roleta_credenciamentos.aprovado_por ELSE NULL END,
        aprovado_em = CASE WHEN roleta_credenciamentos.status = 'aprovado' THEN roleta_credenciamentos.aprovado_em ELSE now() END,
        saiu_em = NULL
      RETURNING id INTO v_cred_id;

      FOREACH v_seg IN ARRAY ARRAY[v_seg1, v_seg2] LOOP
        IF v_seg IS NOT NULL THEN
          PERFORM public.upsert_roleta_fila(v_profile_id, v_seg, p_janela, v_hoje, v_cred_id);
        END IF;
      END LOOP;

      INSERT INTO corretor_disponibilidade (user_id, na_roleta, status, updated_at)
      VALUES (v_auth_user_id, true, 'na_empresa', now())
      ON CONFLICT (user_id) DO UPDATE SET na_roleta = true, status = 'na_empresa', updated_at = now();

      RETURN json_build_object('success', true, 'credenciamento_id', v_cred_id, 'status', 'aprovado',
        'message', 'Credenciamento aprovado! Você está na roleta.');
    END IF;
  END IF;

  INSERT INTO roleta_credenciamentos (
    corretor_id, auth_user_id, data, janela,
    segmento_1_id, segmento_2_id, status
  ) VALUES (
    v_profile_id, v_auth_user_id, v_hoje, p_janela,
    v_seg1, v_seg2, 'pendente'
  )
  ON CONFLICT (corretor_id, data, janela)
  DO UPDATE SET
    segmento_1_id = EXCLUDED.segmento_1_id,
    segmento_2_id = EXCLUDED.segmento_2_id,
    status = CASE
      WHEN roleta_credenciamentos.status = 'aprovado' THEN 'aprovado'
      ELSE 'pendente'
    END,
    saiu_em = NULL
  RETURNING id INTO v_cred_id;

  RETURN json_build_object('success', true, 'credenciamento_id', v_cred_id,
    'status', 'pendente',
    'message', 'Credenciamento enviado! Aguardando aprovação do CEO.');
END;
$function$
;

CREATE OR REPLACE FUNCTION public.roleta_fechar_semana(p_semana_inicio date DEFAULT NULL::date, p_notificar boolean DEFAULT true)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_ini date; v_fim date; v_meta int := public.roleta_visitas_meta();
  r record; v_vis numeric; v_pct numeric; v_sit text; v_n int := 0; g record; v_label text;
BEGIN
  v_ini := COALESCE(p_semana_inicio, v_hoje - ((EXTRACT(ISODOW FROM v_hoje)::int) - 1) - 7);
  v_fim := v_ini + 6;
  IF public.roleta_home_office_ativo(v_ini) AND public.roleta_home_office_ativo(v_fim) THEN
    RETURN 0;
  END IF;
  v_label := to_char(v_ini,'DD') || '–' || to_char(v_fim,'DD/MM');
  FOR r IN SELECT DISTINCT ON (tm.user_id) tm.user_id, tm.gerente_id FROM public.team_members tm
           WHERE tm.status = 'ativo' AND tm.user_id IS NOT NULL AND tm.user_id <> tm.gerente_id
           ORDER BY tm.user_id, tm.updated_at DESC LOOP
    BEGIN
      v_vis := COALESCE(public.roleta_visitas_realizadas_periodo(r.user_id, v_ini, v_fim), 0);
      v_pct := (public.crm_saude_corretor(r.user_id)->>'pct')::numeric;
      v_sit := CASE WHEN v_vis >= v_meta THEN 'apto' WHEN v_vis > 0 THEN 'evolucao' ELSE 'retomada' END;
      INSERT INTO public.roleta_fechamento_semanal (semana_inicio, corretor_id, gerente_id, visitas_validas, visitas_pontos, crm_pct, situacao, um_a_um_pendente)
      VALUES (v_ini, r.user_id, r.gerente_id, floor(v_vis)::int, v_vis, round(v_pct,1), v_sit, v_sit = 'retomada')
      ON CONFLICT (semana_inicio, corretor_id) DO NOTHING;
      IF FOUND THEN
        v_n := v_n + 1;
        IF p_notificar THEN
          PERFORM public.criar_notificacao(r.user_id, 'performance', 'fechamento_semanal',
            '📊 Fechamento da semana ' || v_label,
            'Você fez ' || public.roleta_fmt_visitas(v_vis) || ' visita' || CASE WHEN v_vis = 1 THEN '' ELSE 's' END || ' válida' || CASE WHEN v_vis = 1 THEN '' ELSE 's' END || '. Situação: ' ||
              CASE v_sit WHEN 'apto' THEN 'Apto' WHEN 'evolucao' THEN 'Em evolução' ELSE 'Plano de retomada' END || '.',
            jsonb_build_object('semana_inicio', v_ini, 'situacao', v_sit, 'visitas', v_vis),
            'fechamento_' || v_ini::text || '_' || r.user_id::text);
        END IF;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END LOOP;

  IF p_notificar THEN
    FOR g IN SELECT gerente_id, count(*) FILTER (WHERE situacao='apto') a, count(*) FILTER (WHERE situacao='evolucao') e, count(*) FILTER (WHERE situacao='retomada') rt
             FROM public.roleta_fechamento_semanal WHERE semana_inicio = v_ini AND gerente_id IS NOT NULL GROUP BY gerente_id LOOP
      BEGIN
        PERFORM public.criar_notificacao(g.gerente_id, 'performance', 'fechamento_semanal_equipe',
          '📊 Fechamento da semana ' || v_label,
          g.a || ' aptos, ' || g.e || ' em evolução, ' || g.rt || ' em plano de retomada (1:1 obrigatório).',
          jsonb_build_object('semana_inicio', v_ini),
          'fechamento_equipe_' || v_ini::text || '_' || g.gerente_id::text);
      EXCEPTION WHEN OTHERS THEN NULL;
      END;
    END LOOP;
  END IF;
  RETURN v_n;
END;
$function$
;
