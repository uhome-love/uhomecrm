-- Ajuste: corrige a checagem do token de conector e torna a revogação imediata.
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

NOTIFY pgrst, 'reload config';
