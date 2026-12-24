-- Conector MCP UhomeSales — Fase 0 + MVP de leitura (autorizado por Lucas em 23/12/2026)
-- 1) Token OAuth de conector (claim client_id) só alcança as três consultas do conector,
--    sempre em transação somente leitura. Sessões normais do CRM não são afetadas.
-- 2) Token de conector não acessa arquivos.
-- 3) Consultas do MVP: quem_sou_eu, meu_dia, buscar_lead, com escopo por cargo.

CREATE OR REPLACE FUNCTION public.conector_sessao_ativa(p_sessao uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = ''
AS $fn$
  SELECT EXISTS (
    SELECT 1
    FROM auth.sessions s
    JOIN auth.oauth_consents c ON c.user_id = s.user_id AND c.client_id = s.oauth_client_id
    WHERE s.id = p_sessao AND c.revoked_at IS NULL
      AND (s.not_after IS NULL OR s.not_after > now())
  )
$fn$;
REVOKE ALL ON FUNCTION public.conector_sessao_ativa(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conector_sessao_ativa(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.conector_pre_request()
RETURNS void
LANGUAGE plpgsql
AS $fn$
DECLARE
  v_claims text := pg_catalog.current_setting('request.jwt.claims', true);
  v_path text;
  v_sessao uuid;
BEGIN
  -- Sessão normal do CRM: sai na primeira checagem, sem custo relevante.
  IF v_claims IS NULL OR v_claims NOT LIKE '%"client_id"%' THEN
    RETURN;
  END IF;
  IF COALESCE((v_claims::jsonb) ->> 'client_id', '') = '' THEN
    RETURN;
  END IF;

  -- Revogação imediata: a conexão precisa continuar existindo e autorizada.
  BEGIN
    v_sessao := NULLIF((v_claims::jsonb) ->> 'session_id', '')::uuid;
  EXCEPTION WHEN OTHERS THEN
    v_sessao := NULL;
  END;
  IF v_sessao IS NULL OR NOT public.conector_sessao_ativa(v_sessao) THEN
    RAISE EXCEPTION 'Conexão do agente revogada ou encerrada.' USING ERRCODE = '42501';
  END IF;

  v_path := COALESCE(pg_catalog.current_setting('request.path', true), '');
  IF v_path NOT IN ('/rpc/mcp_quem_sou_eu', '/rpc/mcp_meu_dia', '/rpc/mcp_buscar_lead') THEN
    RAISE EXCEPTION 'Conector somente leitura: este recurso não está disponível para agentes.'
      USING ERRCODE = '42501';
  END IF;

  PERFORM pg_catalog.set_config('transaction_read_only', 'on', true);
END;
$fn$;

REVOKE ALL ON FUNCTION public.conector_pre_request() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.conector_pre_request() TO anon, authenticated, service_role;

ALTER ROLE authenticator SET pgrst.db_pre_request = 'public.conector_pre_request';
NOTIFY pgrst, 'reload config';

DROP POLICY IF EXISTS conector_sem_acesso_arquivos ON storage.objects;
CREATE POLICY conector_sem_acesso_arquivos ON storage.objects
  AS RESTRICTIVE FOR ALL TO authenticated
  USING (coalesce(auth.jwt() ->> 'client_id', '') = '')
  WITH CHECK (coalesce(auth.jwt() ->> 'client_id', '') = '');

-- Identidade e escopo de quem chama. Cargo vem de user_roles; equipe de team_members.
CREATE OR REPLACE FUNCTION public.mcp_contexto()
RETURNS TABLE(auth_id uuid, profile_id uuid, nome text, cargo text, papel text, papeis text[], corretores uuid[])
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_uid uuid := auth.uid();
  v_p record;
  v_papeis text[];
  v_papel text;
  v_corr uuid[];
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado.' USING ERRCODE = '28000';
  END IF;

  SELECT p.id, p.nome, p.cargo, p.ativo INTO v_p
  FROM public.profiles p WHERE p.user_id = v_uid LIMIT 1;
  IF NOT FOUND OR v_p.ativo IS NOT TRUE THEN
    RAISE EXCEPTION 'Usuário sem acesso ativo ao CRM.' USING ERRCODE = '42501';
  END IF;

  SELECT coalesce(array_agg(ur.role::text ORDER BY ur.role::text), '{}') INTO v_papeis
  FROM public.user_roles ur WHERE ur.user_id = v_uid;

  v_papel := CASE
    WHEN 'admin' = ANY(v_papeis) THEN 'admin'
    WHEN 'diretor' = ANY(v_papeis) THEN 'diretor'
    WHEN 'gestor' = ANY(v_papeis) THEN 'gestor'
    WHEN 'corretor' = ANY(v_papeis) THEN 'corretor'
    ELSE NULL END;
  IF v_papel IS NULL THEN
    RAISE EXCEPTION 'Seu cargo não tem ferramentas comerciais no conector.' USING ERRCODE = '42501';
  END IF;

  IF v_papel IN ('admin', 'diretor') THEN
    v_corr := NULL; -- consolidado
  ELSIF v_papel = 'gestor' THEN
    SELECT array_agg(DISTINCT x) INTO v_corr FROM (
      SELECT r.user_id AS x FROM public.resolve_managed_brokers(v_uid) r
      UNION SELECT v_uid
    ) s;
  ELSE
    v_corr := ARRAY[v_uid];
  END IF;

  RETURN QUERY SELECT v_uid, v_p.id, v_p.nome, v_p.cargo, v_papel, v_papeis, v_corr;
END;
$fn$;

CREATE OR REPLACE FUNCTION public.mcp_quem_sou_eu()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c record;
  v_equipe jsonb;
  v_gerente text;
BEGIN
  SELECT * INTO c FROM public.mcp_contexto();

  IF c.papel = 'gestor' THEN
    SELECT coalesce(jsonb_agg(p.nome ORDER BY p.nome), '[]'::jsonb) INTO v_equipe
    FROM public.profiles p
    WHERE p.user_id = ANY(c.corretores) AND p.user_id <> c.auth_id AND p.ativo IS TRUE;
  ELSIF c.papel = 'corretor' THEN
    SELECT p.nome INTO v_gerente
    FROM public.team_members tm JOIN public.profiles p ON p.user_id = tm.gerente_id
    WHERE tm.user_id = c.auth_id AND tm.status = 'ativo' LIMIT 1;
  END IF;

  RETURN jsonb_build_object(
    'nome', c.nome,
    'cargo', c.cargo,
    'papel', c.papel,
    'papeis', to_jsonb(c.papeis),
    'escopo', CASE c.papel
      WHEN 'corretor' THEN 'Somente os seus próprios leads, tarefas e visitas.'
      WHEN 'gestor' THEN 'Os seus e os dos corretores ativos da sua equipe.'
      ELSE 'Visão consolidada da empresa.' END,
    'gerente', v_gerente,
    'equipe', v_equipe,
    'somente_leitura', true,
    'gerado_em', to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SS"-03:00"')
  );
END;
$fn$;

CREATE OR REPLACE FUNCTION public.mcp_meu_dia(p_corretor_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $fn$
DECLARE
  c record;
  v_ids uuid[];
  v_agora timestamp := now() AT TIME ZONE 'America/Sao_Paulo';
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
  v_out jsonb;
BEGIN
  SELECT * INTO c FROM public.mcp_contexto();
  v_ids := c.corretores;
  IF p_corretor_id IS NOT NULL THEN
    IF v_ids IS NOT NULL AND NOT (p_corretor_id = ANY(v_ids)) THEN
      RAISE EXCEPTION 'Esse corretor está fora do seu escopo.' USING ERRCODE = '42501';
    END IF;
    v_ids := ARRAY[p_corretor_id];
  END IF;

  WITH itens AS (
    -- Visitas em aberto: sem resultado (passou 2h do horário) ou de hoje
    SELECT
      CASE WHEN (v.data_visita + coalesce(v.hora_visita, time '23:59')) + interval '2 hours' < v_agora THEN 1 ELSE 2 END AS prio,
      CASE WHEN (v.data_visita + coalesce(v.hora_visita, time '23:59')) + interval '2 hours' < v_agora THEN 'visita_sem_resultado' ELSE 'visita_hoje' END AS tipo,
      v.pipeline_lead_id AS lead_id,
      coalesce(l.nome, v.nome_cliente) AS cliente,
      v.corretor_id AS corretor_id,
      (v.data_visita + coalesce(v.hora_visita, time '00:00')) AS quando,
      coalesce(v.empreendimento, l.empreendimento) AS detalhe
    FROM public.visitas v
    LEFT JOIN public.pipeline_leads l ON l.id = v.pipeline_lead_id
    WHERE v.status IN ('marcada', 'confirmada', 'reagendada')
      AND v.data_visita <= v_hoje
      AND v.data_visita >= v_hoje - 60
      AND (v_ids IS NULL OR v.corretor_id = ANY(v_ids))
      AND (coalesce(l.is_teste, false) = false OR l.corretor_id = c.auth_id)

    UNION ALL
    -- Leads novos ou sem contato
    SELECT 3, 'lead_sem_contato', l.id, l.nome, l.corretor_id,
      (coalesce(l.aceito_em, l.created_at) AT TIME ZONE 'America/Sao_Paulo'),
      concat_ws(' · ', s.nome, l.empreendimento)
    FROM public.pipeline_leads l
    JOIN public.pipeline_stages s ON s.id = l.stage_id
    WHERE s.tipo IN ('novo_lead', 'sem_contato')
      AND coalesce(l.arquivado, false) = false
      AND l.corretor_id IS NOT NULL
      AND (v_ids IS NULL OR l.corretor_id = ANY(v_ids))
      AND (coalesce(l.is_teste, false) = false OR l.corretor_id = c.auth_id)

    UNION ALL
    -- Tarefas vencidas ou de hoje
    SELECT
      CASE WHEN t.vence_em < v_hoje THEN 4 ELSE 5 END,
      CASE WHEN t.vence_em < v_hoje THEN 'tarefa_vencida' ELSE 'tarefa_hoje' END,
      t.pipeline_lead_id, l.nome, t.responsavel_id,
      (t.vence_em + coalesce(t.hora_vencimento, time '23:59')),
      t.titulo
    FROM public.pipeline_tarefas t
    LEFT JOIN public.pipeline_leads l ON l.id = t.pipeline_lead_id
    WHERE t.status = 'pendente'
      AND t.vence_em <= v_hoje
      AND (v_ids IS NULL OR t.responsavel_id = ANY(v_ids))
      AND (l.id IS NULL OR v_ids IS NULL OR l.corretor_id = ANY(v_ids))
      AND coalesce(l.arquivado, false) = false
      AND (coalesce(l.is_teste, false) = false OR l.corretor_id = c.auth_id)
  ),
  ordenados AS (
    SELECT i.*, p.nome AS corretor_nome,
      row_number() OVER (ORDER BY i.prio, CASE WHEN i.prio IN (1, 2, 5) THEN i.quando END ASC, i.quando DESC) AS rn
    FROM itens i LEFT JOIN public.profiles p ON p.user_id = i.corretor_id
  )
  SELECT jsonb_build_object(
    'gerado_em', to_char(v_agora, 'YYYY-MM-DD"T"HH24:MI:SS"-03:00"'),
    'data', to_char(v_hoje, 'YYYY-MM-DD'),
    'escopo', jsonb_build_object(
      'papel', c.papel,
      'alcance', CASE WHEN v_ids IS NULL THEN 'empresa' WHEN cardinality(v_ids) = 1 THEN 'individual' ELSE 'equipe' END,
      'pessoas', CASE WHEN v_ids IS NULL THEN NULL ELSE cardinality(v_ids) END),
    'resumo', jsonb_build_object(
      'visitas_sem_resultado', count(*) FILTER (WHERE tipo = 'visita_sem_resultado'),
      'visitas_hoje', count(*) FILTER (WHERE tipo = 'visita_hoje'),
      'leads_sem_contato', count(*) FILTER (WHERE tipo = 'lead_sem_contato'),
      'tarefas_vencidas', count(*) FILTER (WHERE tipo = 'tarefa_vencida'),
      'tarefas_hoje', count(*) FILTER (WHERE tipo = 'tarefa_hoje')),
    'pendencias_priorizadas', coalesce(jsonb_agg(jsonb_build_object(
        'prioridade', rn, 'tipo', tipo, 'lead_id', lead_id, 'cliente', cliente,
        'corretor', corretor_nome,
        'quando', to_char(quando, 'YYYY-MM-DD"T"HH24:MI'),
        'detalhe', left(detalhe, 160)) ORDER BY rn) FILTER (WHERE rn <= 30), '[]'::jsonb),
    'cobertura', jsonb_build_object('total', count(*), 'listados', least(count(*), 30),
      'ordem', 'visita sem resultado, visita de hoje, lead sem contato, tarefa vencida, tarefa de hoje'),
    'somente_leitura', true
  ) INTO v_out
  FROM ordenados;

  RETURN v_out;
END;
$fn$;

CREATE OR REPLACE FUNCTION public.mcp_buscar_lead(p_termo text DEFAULT NULL, p_lead_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $fn$
DECLARE
  c record;
  v_termo text := btrim(coalesce(p_termo, ''));
  v_like text;
  v_dig text;
  v_agora timestamp := now() AT TIME ZONE 'America/Sao_Paulo';
  v_lead jsonb;
  v_out jsonb;
BEGIN
  SELECT * INTO c FROM public.mcp_contexto();

  IF p_lead_id IS NOT NULL THEN
    SELECT jsonb_build_object(
      'lead_id', l.id, 'nome', l.nome,
      'telefone_final', right(regexp_replace(coalesce(l.telefone, ''), '\D', '', 'g'), 4),
      'etapa', s.nome, 'corretor', p.nome, 'empreendimento', l.empreendimento,
      'origem', l.origem, 'temperatura', l.temperatura, 'arquivado', coalesce(l.arquivado, false),
      'teste', coalesce(l.is_teste, false),
      'entrou_em', to_char(l.created_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI'),
      'ultima_acao_em', to_char(l.ultima_acao_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI'),
      'tarefas_pendentes', (SELECT coalesce(jsonb_agg(x ORDER BY x->>'vence_em'), '[]'::jsonb) FROM (
          SELECT jsonb_build_object('titulo', t.titulo, 'vence_em', to_char(t.vence_em, 'YYYY-MM-DD'), 'hora', to_char(t.hora_vencimento, 'HH24:MI')) AS x
          FROM public.pipeline_tarefas t WHERE t.pipeline_lead_id = l.id AND t.status = 'pendente'
          ORDER BY t.vence_em LIMIT 5) q),
      'visitas', (SELECT coalesce(jsonb_agg(x), '[]'::jsonb) FROM (
          SELECT jsonb_build_object('data', to_char(v.data_visita, 'YYYY-MM-DD'), 'hora', to_char(v.hora_visita, 'HH24:MI'),
            'status', v.status, 'empreendimento', v.empreendimento) AS x
          FROM public.visitas v WHERE v.pipeline_lead_id = l.id
          ORDER BY v.data_visita DESC, v.hora_visita DESC NULLS LAST LIMIT 5) q),
      'historico_recente', (SELECT coalesce(jsonb_agg(x), '[]'::jsonb) FROM (
          SELECT jsonb_build_object('quando', to_char(a.created_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI'),
            'tipo', a.tipo, 'titulo', a.titulo, 'resumo', left(a.descricao, 240)) AS x
          FROM public.pipeline_atividades a WHERE a.pipeline_lead_id = l.id
          ORDER BY a.created_at DESC LIMIT 10) q)
    ) INTO v_lead
    FROM public.pipeline_leads l
    LEFT JOIN public.pipeline_stages s ON s.id = l.stage_id
    LEFT JOIN public.profiles p ON p.user_id = l.corretor_id
    WHERE l.id = p_lead_id
      AND (c.corretores IS NULL OR l.corretor_id = ANY(c.corretores))
      AND (coalesce(l.is_teste, false) = false OR l.corretor_id = c.auth_id);

    RETURN jsonb_build_object(
      'gerado_em', to_char(v_agora, 'YYYY-MM-DD"T"HH24:MI:SS"-03:00"'),
      'encontrado', v_lead IS NOT NULL,
      'lead', v_lead,
      'somente_leitura', true);
  END IF;

  IF length(v_termo) < 3 THEN
    RAISE EXCEPTION 'Informe ao menos 3 letras do nome ou 4 dígitos finais do telefone.' USING ERRCODE = '22023';
  END IF;
  v_like := '%' || replace(replace(replace(v_termo, '\', '\\'), '%', '\%'), '_', '\_') || '%';
  v_dig := regexp_replace(v_termo, '\D', '', 'g');

  WITH achados AS (
    SELECT l.id, l.nome, l.telefone, l.empreendimento, l.arquivado, l.is_teste, l.updated_at,
           s.nome AS etapa, p.nome AS corretor
    FROM public.pipeline_leads l
    LEFT JOIN public.pipeline_stages s ON s.id = l.stage_id
    LEFT JOIN public.profiles p ON p.user_id = l.corretor_id
    WHERE (c.corretores IS NULL OR l.corretor_id = ANY(c.corretores))
      AND (coalesce(l.is_teste, false) = false OR l.corretor_id = c.auth_id)
      AND (l.nome ILIKE v_like
           OR (length(v_dig) >= 4 AND regexp_replace(coalesce(l.telefone, ''), '\D', '', 'g') LIKE '%' || v_dig))
    ORDER BY coalesce(l.arquivado, false), l.updated_at DESC NULLS LAST
    LIMIT 11
  )
  SELECT jsonb_build_object(
    'gerado_em', to_char(v_agora, 'YYYY-MM-DD"T"HH24:MI:SS"-03:00"'),
    'resultados', coalesce(jsonb_agg(jsonb_build_object(
        'lead_id', id, 'nome', nome,
        'telefone_final', right(regexp_replace(coalesce(telefone, ''), '\D', '', 'g'), 4),
        'etapa', etapa, 'corretor', corretor, 'empreendimento', empreendimento,
        'arquivado', coalesce(arquivado, false), 'teste', coalesce(is_teste, false))
      ORDER BY coalesce(arquivado, false), updated_at DESC NULLS LAST) FILTER (WHERE rn <= 10), '[]'::jsonb),
    'ha_mais', count(*) > 10,
    'somente_leitura', true
  ) INTO v_out
  FROM (SELECT a.*, row_number() OVER (ORDER BY coalesce(a.arquivado, false), a.updated_at DESC NULLS LAST) AS rn FROM achados a) z;

  RETURN v_out;
END;
$fn$;

REVOKE ALL ON FUNCTION public.mcp_contexto() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.mcp_quem_sou_eu() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.mcp_meu_dia(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.mcp_buscar_lead(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mcp_contexto() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mcp_quem_sou_eu() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mcp_meu_dia(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mcp_buscar_lead(text, uuid) TO authenticated, service_role;
