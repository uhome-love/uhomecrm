-- Single-sale exception approved by Lucas in chat on 2026-12-16.
-- No fake storage object/path and no generic bypass or editable flag.
CREATE OR REPLACE FUNCTION public.venda_ato_excecao_autorizada(p_venda public.negocios)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT COALESCE(
   p_venda.id = '873f48c8-1545-4e50-ae3e-ffda2879981d'::uuid
   AND p_venda.pipeline_lead_id = '4533c586-adc0-489f-b5d9-32f7df619e04'::uuid
   AND p_venda.intermediacao_id = '023cc98d-f4d3-4c50-8499-5992e97fc7e4'::uuid
   AND p_venda.empreendimento_canonico_id = 'cda11585-d31f-4a54-97b7-073e2f574e7c'::uuid
   AND p_venda.corretor_id = '404363aa-6377-4e6c-89c0-c13d579a69a6'::uuid
   AND p_venda.unidade = '1908' AND p_venda.vgv_final = 379100
   AND p_venda.data_assinatura = DATE '2026-09-18'
   AND p_venda.comprovante_ato_path IS NULL
   AND EXISTS (
     SELECT 1 FROM public.financeiro_historico h
     WHERE h.entidade = 'negocios' AND h.entidade_id = p_venda.id
       AND h.acao = 'excecao_ato_awa_autorizada'
       AND h.user_id = '0de4a362-5349-4d68-a4ef-c08da5838fa0'::uuid
       AND h.depois @> '{"autorizado_por":"Lucas","autorizado_em":"2026-12-16","comprovante_dispensado":true,"unidade":"1908","vgv":379100,"data_assinatura":"2026-09-18"}'::jsonb
   ), false);
$$;
REVOKE ALL ON FUNCTION public.venda_ato_excecao_autorizada(public.negocios) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.venda_ato_excecao_autorizada(public.negocios) TO service_role;
COMMENT ON FUNCTION public.venda_ato_excecao_autorizada(public.negocios) IS 'Single historical AWA 1908 exception authorized by Lucas 2026-12-16; requires immutable financial authorization and exact sale fields.';

CREATE OR REPLACE FUNCTION public.validar_venda_completa(p_venda negocios)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_emp public.empreendimentos_canonicos; v_inter public.intermediacoes;
BEGIN
  SELECT * INTO v_emp FROM public.empreendimentos_canonicos WHERE id=p_venda.empreendimento_canonico_id;
  IF NOT FOUND OR NULLIF(btrim(v_emp.construtora),'') IS NULL THEN RAISE EXCEPTION 'Selecione um empreendimento oficial com construtora.'; END IF;
  IF p_venda.construtora IS DISTINCT FROM v_emp.construtora OR p_venda.empreendimento IS DISTINCT FROM v_emp.nome THEN RAISE EXCEPTION 'Empreendimento e construtora devem corresponder ao cadastro oficial.'; END IF;
  IF NULLIF(btrim(p_venda.unidade),'') IS NULL THEN RAISE EXCEPTION 'Informe a unidade.'; END IF;
  IF p_venda.vgv_final IS NULL OR p_venda.vgv_final<=0 OR p_venda.vgv_final::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'Informe o VGV final positivo.'; END IF;
  IF p_venda.data_assinatura IS NULL OR p_venda.data_assinatura>(now() AT TIME ZONE 'America/Sao_Paulo')::date THEN RAISE EXCEPTION 'Informe a data real da assinatura, sem data futura.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id=p_venda.corretor_id AND user_id IS NOT NULL) THEN RAISE EXCEPTION 'A venda precisa de um corretor vinculado.'; END IF;
  SELECT * INTO v_inter FROM public.intermediacoes WHERE id=p_venda.intermediacao_id AND status='ativa';
  IF NOT FOUND OR v_inter.negocio_id IS DISTINCT FROM p_venda.id OR v_inter.pipeline_lead_id IS DISTINCT FROM p_venda.pipeline_lead_id THEN RAISE EXCEPTION 'Anexe uma intermediação ativa vinculada a este cliente e negócio.'; END IF;
  IF NULLIF(btrim(v_inter.arquivo_path),'') IS NULL OR NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id='intermediacoes' AND name=v_inter.arquivo_path) THEN RAISE EXCEPTION 'O documento da intermediação não está disponível.'; END IF;
  -- Unidade diferente da intermediação não bloqueia (imóvel avulso/revenda pode variar); fica registrada no histórico.
  IF lower(btrim(coalesce(v_inter.unidade,''))) IS DISTINCT FROM lower(btrim(p_venda.unidade))
     AND NOT EXISTS (SELECT 1 FROM public.negocios_atividades WHERE negocio_id=p_venda.id AND tipo='divergencia_unidade') THEN
    INSERT INTO public.negocios_atividades(negocio_id,tipo,titulo,descricao,created_by)
    VALUES(p_venda.id,'divergencia_unidade','Unidade diferente da intermediação','Venda: '||btrim(p_venda.unidade)||' · Intermediação: '||coalesce(nullif(btrim(v_inter.unidade),''),'—'),auth.uid());
  END IF;
  -- Lucas authorized only AWA 1908 on 2026-12-16; every other document check above remains mandatory.
  IF public.venda_ato_excecao_autorizada(p_venda) THEN RETURN; END IF;
  IF NULLIF(btrim(p_venda.comprovante_ato_path),'') IS NULL OR NOT (p_venda.comprovante_ato_path LIKE p_venda.id::text||'/%' OR p_venda.comprovante_ato_path LIKE 'lead/'||p_venda.pipeline_lead_id::text||'/%') THEN RAISE EXCEPTION 'Anexe o comprovante do ato deste cliente.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id='vendas-docs' AND name=p_venda.comprovante_ato_path AND metadata->>'mimetype' IN ('application/pdf','image/jpeg','image/png','image/webp')) THEN RAISE EXCEPTION 'O comprovante do ato deve existir e ser PDF ou imagem.'; END IF;
END $function$;
