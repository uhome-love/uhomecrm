ALTER TABLE public.visitas ADD COLUMN IF NOT EXISTS pos_visita_registro jsonb;
COMMENT ON COLUMN public.visitas.pos_visita_registro IS 'Foto original do registro da visita; situação e feedback preservados para medir qualidade e conversão.';

CREATE OR REPLACE FUNCTION public.proteger_registro_pos_visita() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.pos_visita_registro->>'situacao' IN ('quer_avancar','vai_pensar','outras_opcoes','sem_interesse') AND
     (NEW.pos_visita_registro IS DISTINCT FROM OLD.pos_visita_registro OR NEW.resultado_visita IS DISTINCT FROM OLD.resultado_visita OR NEW.status IS DISTINCT FROM OLD.status) THEN
    RAISE EXCEPTION 'O resultado original da visita está preservado. Registre uma nova visita ou um novo atendimento para atualizar a situação.';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER proteger_registro_pos_visita BEFORE UPDATE ON public.visitas FOR EACH ROW EXECUTE FUNCTION public.proteger_registro_pos_visita();
REVOKE ALL ON FUNCTION public.proteger_registro_pos_visita() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.proteger_registro_pos_visita() TO service_role;

CREATE OR REPLACE FUNCTION public.registrar_resultado_visita(p_visita_id uuid, p_dados jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
 v public.visitas; l public.pipeline_leads; v_sit text; v_passo text; v_resultado text; v_obs text;
 v_destino text; v_etapa uuid; v_anterior uuid; v_flags jsonb; v_tarefa text; v_data date;
 v_nova_data date; v_nova_hora time; v_perfil text; v_label text; v_motivo text; v_tipo text;
 v_texto text; v_now timestamptz := now(); v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
 v_snapshot jsonb; v_jornada jsonb; v_nova_visita uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Entre na sua conta.'; END IF;
 SELECT * INTO v FROM public.visitas WHERE id=p_visita_id FOR UPDATE;
 IF NOT FOUND OR NOT (v.corretor_id=auth.uid() OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'diretor') OR (public.has_role(auth.uid(),'gestor') AND public.is_lead_in_my_team(v.corretor_id))) THEN RAISE EXCEPTION 'Sem acesso a esta visita.'; END IF;
 IF jsonb_typeof(p_dados) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Dados do resultado inválidos.'; END IF;
 IF v.pos_visita_registro->>'situacao' IN ('quer_avancar','vai_pensar','outras_opcoes','sem_interesse') THEN
   IF v.pos_visita_registro->'dados'=p_dados THEN RETURN jsonb_build_object('ok',true,'repetido',true,'stage_id',v.pos_visita_registro->>'stage_id'); END IF;
   RAISE EXCEPTION 'Esta visita já tem resultado registrado. Atualize o atendimento na ficha do cliente.';
 END IF;
 v_sit:=p_dados->>'situacao'; v_passo:=p_dados->>'passo_id'; v_resultado:=p_dados->>'resultado'; v_obs:=btrim(p_dados->>'observacoes');
 IF length(COALESCE(v_obs,''))<10 OR length(v_obs)>5000 THEN RAISE EXCEPTION 'Escreva como foi a visita (10 a 5000 caracteres).'; END IF;
 IF v_resultado NOT IN ('reagendar','nao_compareceu') OR v_resultado IS NULL THEN
   IF (v.data_visita+COALESCE(v.hora_visita,time '00:00')) AT TIME ZONE 'America/Sao_Paulo'>v_now THEN RAISE EXCEPTION 'A visita ainda não aconteceu.'; END IF;
 END IF;
 IF v_resultado='nao_compareceu' AND (v.data_visita+COALESCE(v.hora_visita,time '00:00')) AT TIME ZONE 'America/Sao_Paulo'>v_now THEN RAISE EXCEPTION 'A visita ainda não aconteceu.'; END IF;
 IF v.pipeline_lead_id IS NOT NULL THEN
   SELECT * INTO l FROM public.pipeline_leads WHERE id=v.pipeline_lead_id FOR UPDATE;
   IF NOT FOUND OR NOT (public.can_access_lead(l.id) OR public.has_role(auth.uid(),'diretor')) THEN RAISE EXCEPTION 'Sem acesso ao cliente desta visita.'; END IF;
   SELECT tipo INTO v_tipo FROM public.pipeline_stages WHERE id=l.stage_id;
   IF l.arquivado OR v_tipo IN ('venda','descarte','caiu') THEN RAISE EXCEPTION 'Cliente encerrado. Registre o atendimento pela ficha sem reabrir esta visita.'; END IF;
   v_anterior:=l.stage_id;
 END IF;
 IF v_resultado='reagendar' THEN v_destino:='visita'; v_label:='Reagendada';
 ELSIF v_resultado='nao_compareceu' THEN v_destino:='aquecimento'; v_label:='Não compareceu'; v_tarefa:='Retornar contato após não comparecimento'; v_data:=v_hoje+1;
 ELSE
   CASE v_sit
     WHEN 'quer_avancar' THEN
       v_label:='Quer avançar'; v_resultado:='gostou_quer_proposta';
       CASE v_passo WHEN 'montar_proposta' THEN v_destino:='proposta'; WHEN 'juntar_documentos' THEN v_destino:='documentacao'; WHEN 'retorno' THEN v_destino:='pos_visita'; v_tarefa:='Retornar contato'; ELSE RAISE EXCEPTION 'Selecione o próximo passo.'; END CASE;
     WHEN 'vai_pensar' THEN
       v_label:='Vai pensar'; v_resultado:='gostou_vai_pensar'; v_destino:='pos_visita';
       CASE v_passo WHEN 'retorno' THEN v_tarefa:='Retornar contato'; WHEN 'material' THEN v_tarefa:='Mandar material/simulação'; WHEN 'nova_visita' THEN v_destino:='visita'; ELSE RAISE EXCEPTION 'Selecione o próximo passo.'; END CASE;
     WHEN 'outras_opcoes' THEN
       v_label:='Quer ver outras opções'; v_resultado:='quer_ver_outro'; v_destino:=p_dados->>'destino_tipo'; v_tarefa:='Buscar imóveis no perfil do cliente'; v_perfil:=btrim(p_dados->>'perfil_busca');
       IF v_passo IS DISTINCT FROM 'busca' OR v_destino IS NULL OR v_destino NOT IN ('pos_visita','qualificacao','aquecimento') OR length(COALESCE(v_perfil,''))<3 THEN RAISE EXCEPTION 'Preencha o perfil da busca e escolha a etapa.'; END IF;
     WHEN 'sem_interesse' THEN
       v_label:='Sem interesse'; v_resultado:='nao_gostou';
       CASE v_passo WHEN 'followup' THEN v_destino:='pos_visita'; v_tarefa:='Follow-up futuro'; WHEN 'atendimento' THEN v_destino:='qualificacao'; v_tarefa:='Mandar outras opções'; WHEN 'descartar' THEN v_destino:='descarte'; ELSE RAISE EXCEPTION 'Selecione o próximo passo.'; END CASE;
     ELSE RAISE EXCEPTION 'Selecione uma das quatro situações.';
   END CASE;
 END IF;
 IF v_tarefa IS NOT NULL AND v_data IS NULL THEN v_data:=NULLIF(p_dados->>'data_proxima_acao','')::date; END IF;
 IF v_tarefa IS NOT NULL AND (v_data IS NULL OR v_data<v_hoje OR v_data>v_hoje+CASE WHEN v_destino='aquecimento' THEN 90 ELSE 30 END) THEN RAISE EXCEPTION 'Selecione uma data dentro do prazo permitido para a tarefa.'; END IF;
 IF v_destino='visita' THEN
   v_nova_data:=NULLIF(p_dados->>'nova_data','')::date; v_nova_hora:=NULLIF(p_dados->>'nova_hora','')::time;
   IF v_nova_data IS NULL OR v_nova_hora IS NULL OR (v_nova_data+v_nova_hora) AT TIME ZONE 'America/Sao_Paulo'<=v_now THEN RAISE EXCEPTION 'Selecione data e horário futuros para a visita.'; END IF;
 END IF;
 IF v_destino='descarte' THEN
   v_tipo:=p_dados->'descarte'->>'tipo'; v_motivo:=p_dados->'descarte'->>'motivo';
   IF v_tipo IS NULL OR v_tipo NOT IN ('reengajavel','definitivo') OR v_motivo IS NULL OR (v_tipo='reengajavel' AND v_motivo NOT IN ('nao_atende','sem_interesse_momento','sem_condicao_financeira','sem_perfil','imovel_nao_atende','desistiu_compra','comprou_outro','outro')) OR (v_tipo='definitivo' AND v_motivo NOT IN ('nao_quer_contato','contato_invalido','lgpd','lead_antigo','duplicado','outro')) THEN RAISE EXCEPTION 'Selecione o tipo e o motivo do descarte.'; END IF;
 END IF;
 IF l.id IS NOT NULL THEN
   SELECT id INTO v_etapa FROM public.pipeline_stages WHERE pipeline_tipo='leads' AND tipo=v_destino AND ativo LIMIT 1;
   IF v_etapa IS NULL THEN RAISE EXCEPTION 'Etapa de destino indisponível.'; END IF;
 ELSIF v_destino IN ('proposta','documentacao','descarte') THEN RAISE EXCEPTION 'Vincule a visita ao cliente antes de escolher este destino.';
 END IF;
 v_texto:=v_label||' · '||v_obs||COALESCE(' · Perfil: '||v_perfil,'')||COALESCE(' · Próximo passo: '||v_tarefa||' em '||to_char(v_data,'DD/MM/YYYY'),'')||COALESCE(' · Próximo passo: '||(p_dados->>'passo'),'')||COALESCE(' · Destino: '||v_destino,'');
 v_snapshot:=jsonb_build_object('situacao',CASE WHEN v_resultado NOT IN ('reagendar','nao_compareceu') THEN v_sit END,'registrada_em',v_now,'registrada_por',auth.uid(),'dados',p_dados,'stage_id',v_etapa);
 IF v_resultado='reagendar' THEN
   UPDATE public.visitas SET resultado_visita='reagendar',status='marcada',data_visita=v_nova_data,hora_visita=v_nova_hora,observacoes=concat_ws(E'\n',NULLIF(observacoes,''),v_texto) WHERE id=v.id;
 ELSE
   UPDATE public.visitas SET resultado_visita=v_resultado,status=CASE WHEN v_resultado='nao_compareceu' THEN 'no_show' ELSE 'realizada' END,observacoes=concat_ws(E'\n',NULLIF(observacoes,''),v_texto),pos_visita_registro=v_snapshot WHERE id=v.id;
 END IF;
 IF l.id IS NOT NULL THEN
   SELECT COALESCE(flag_status,'{}'::jsonb) INTO v_flags FROM public.pipeline_leads WHERE id=l.id;
   v_flags:=v_flags-'descarte_sugerido'-'precisa_novas_opcoes';
   IF v_sit IS NOT NULL THEN v_flags:=v_flags||jsonb_build_object('situacao_pos_visita',v_sit,'situacao_pos_visita_em',v_now); END IF;
   IF v_sit='outras_opcoes' THEN v_flags:=v_flags||jsonb_build_object('precisa_novas_opcoes','sim'); END IF;
   UPDATE public.pipeline_leads SET flag_status=v_flags,ultimo_toque_at=v_now,ultima_acao_at=v_now WHERE id=l.id;
   IF v_destino IN ('proposta','documentacao') THEN
     v_jornada:=public.registrar_jornada_negocio(l.id,v_etapa,p_dados->'jornada',true);
   ELSIF v_destino='descarte' THEN
     UPDATE public.pipeline_leads SET tipo_descarte=v_tipo,motivo_descarte_code=v_motivo,motivo_descarte=CASE WHEN v_tipo='definitivo' THEN 'Inativado: ' ELSE 'Descartado: ' END||v_obs,arquivado=(v_tipo='definitivo'),stage_id=CASE WHEN v_tipo='definitivo' THEN stage_id ELSE v_etapa END,stage_changed_at=v_now WHERE id=l.id;
   ELSE
     UPDATE public.pipeline_leads SET stage_id=v_etapa,stage_changed_at=CASE WHEN stage_id IS DISTINCT FROM v_etapa THEN v_now ELSE stage_changed_at END WHERE id=l.id;
   END IF;
   IF v_tarefa IS NOT NULL THEN
     INSERT INTO public.pipeline_tarefas(pipeline_lead_id,titulo,descricao,tipo,status,responsavel_id,created_by,vence_em,origem,origem_ref)
     VALUES(l.id,v_tarefa||' — '||l.nome,concat_ws(E'\n',v_perfil,v_obs),'lembrete','pendente',COALESCE(l.corretor_id,v.corretor_id),auth.uid(),v_data,'pos_visita',v.id);
     UPDATE public.pipeline_leads SET proxima_acao=v_tarefa,data_proxima_acao=v_data WHERE id=l.id;
   END IF;
   INSERT INTO public.pipeline_atividades(pipeline_lead_id,tipo,titulo,descricao,status,created_by,responsavel_id,data)
   VALUES(l.id,'sistema',CASE WHEN v_resultado='reagendar' THEN 'Visita reagendada' WHEN v_resultado='nao_compareceu' THEN 'Visita não realizada (No Show)' ELSE 'Visita realizada — '||v_label END,v_texto,'concluida',auth.uid(),v.corretor_id,v_hoje);
   IF v_destino NOT IN ('proposta','documentacao') THEN
     INSERT INTO public.pipeline_historico(pipeline_lead_id,stage_anterior_id,stage_novo_id,movido_por,observacao)
     SELECT l.id,v_anterior,stage_id,auth.uid(),v_texto FROM public.pipeline_leads WHERE id=l.id AND stage_id IS DISTINCT FROM v_anterior;
   END IF;
 END IF;
 IF v_destino='visita' AND v_resultado<>'reagendar' THEN
   INSERT INTO public.visitas(corretor_id,gerente_id,pipeline_lead_id,nome_cliente,empreendimento,empreendimento_canonico_id,data_visita,hora_visita,status,origem,created_by,observacoes)
   VALUES(v.corretor_id,v.gerente_id,l.id,v.nome_cliente,v.empreendimento,v.empreendimento_canonico_id,v_nova_data,v_nova_hora,'marcada',v.origem,auth.uid(),'Nova visita após feedback: '||v_obs) RETURNING id INTO v_nova_visita;
 END IF;
 RETURN jsonb_build_object('ok',true,'stage_id',v_etapa,'nova_visita_id',v_nova_visita);
END $$;
REVOKE ALL ON FUNCTION public.registrar_resultado_visita(uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.registrar_resultado_visita(uuid,jsonb) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.rpc_termometro_visitas(p_inicio date,p_fim date,p_gerente uuid DEFAULT NULL,p_corretor uuid DEFAULT NULL,p_produto uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_usuarios uuid[]; v_result jsonb;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Entre na sua conta.'; END IF;
 IF p_inicio IS NULL OR p_fim IS NULL OR p_inicio>p_fim OR p_fim-p_inicio>366 THEN RAISE EXCEPTION 'Selecione um período de até 366 dias.'; END IF;
 IF public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'diretor') THEN
   SELECT array_agg(user_id) INTO v_usuarios FROM public.profiles;
 ELSIF public.has_role(auth.uid(),'gestor') THEN
   SELECT array_agg(user_id) INTO v_usuarios FROM (SELECT user_id FROM public.team_members WHERE gerente_id=auth.uid() AND status='ativo' UNION SELECT auth.uid()) t;
 ELSE v_usuarios:=ARRAY[auth.uid()]; END IF;
 IF p_gerente IS NOT NULL THEN
   IF NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'diretor') OR (public.has_role(auth.uid(),'gestor') AND p_gerente=auth.uid())) THEN RAISE EXCEPTION 'Sem acesso a esta equipe.'; END IF;
   SELECT array_agg(u) INTO v_usuarios FROM unnest(v_usuarios) u WHERE u=p_gerente OR EXISTS(SELECT 1 FROM public.team_members t WHERE t.user_id=u AND t.gerente_id=p_gerente AND t.status='ativo');
 END IF;
 IF p_corretor IS NOT NULL THEN
   IF NOT COALESCE(p_corretor=ANY(v_usuarios),false) THEN RAISE EXCEPTION 'Sem acesso a este corretor.'; END IF;
   v_usuarios:=ARRAY[p_corretor];
 END IF;
 WITH visitas AS (
   SELECT f.visita_id,f.pipeline_lead_id,f.empreendimento,f.corretor_nome,f.gerente_auth_id,f.data_visita,v.pos_visita_registro,
   v.pos_visita_registro->>'situacao' AS situacao,(v.pos_visita_registro->>'registrada_em')::timestamptz AS registrada_em
   FROM public.v_fato_visita f JOIN public.visitas v ON v.id=f.visita_id LEFT JOIN public.pipeline_leads pl ON pl.id=f.pipeline_lead_id
   WHERE f.conta_realizada AND f.data_visita BETWEEN p_inicio AND p_fim AND f.corretor_auth_id=ANY(v_usuarios)
   AND (pl.id IS NULL OR NOT pl.is_teste) AND (p_produto IS NULL OR f.empreendimento_canonico_id=p_produto)
 ), clientes AS (
   SELECT DISTINCT ON (pipeline_lead_id) * FROM visitas WHERE pipeline_lead_id IS NOT NULL AND situacao IS NOT NULL
   ORDER BY pipeline_lead_id,registrada_em DESC
 ), conversao AS (
   SELECT c.*,h.criada AS avancou_em,h.etapa,
     EXISTS(SELECT 1 FROM public.visitas nv WHERE nv.pipeline_lead_id=c.pipeline_lead_id AND nv.created_at>c.registrada_em AND nv.id<>c.visita_id) AS nova_visita
   FROM clientes c LEFT JOIN LATERAL (
     SELECT ph.created_at AS criada,ps.tipo AS etapa FROM public.pipeline_historico ph JOIN public.pipeline_stages ps ON ps.id=ph.stage_novo_id
     WHERE ph.pipeline_lead_id=c.pipeline_lead_id AND ph.created_at>=c.registrada_em AND ps.tipo IN ('documentacao','proposta','contrato_gerado','venda')
     ORDER BY ph.created_at LIMIT 1
   ) h ON true
 ), situacoes AS (
   SELECT s.situacao,(SELECT count(*) FROM visitas v WHERE v.situacao=s.situacao) AS visitas,
     (SELECT count(*) FROM conversao c WHERE c.situacao=s.situacao) AS clientes,
     (SELECT count(*) FROM conversao c WHERE c.situacao=s.situacao AND c.avancou_em IS NOT NULL) AS avancaram,
     (SELECT count(*) FROM conversao c WHERE c.situacao=s.situacao AND c.nova_visita) AS novas_visitas,
     (SELECT round(avg(extract(epoch FROM (c.avancou_em-c.registrada_em))/86400)::numeric,1) FROM conversao c WHERE c.situacao=s.situacao AND c.avancou_em IS NOT NULL) AS dias_ate_negocio
   FROM unnest(ARRAY['quer_avancar','vai_pensar','outras_opcoes','sem_interesse']) s(situacao)
 )
 SELECT jsonb_build_object('realizadas',(SELECT count(*) FROM visitas),'sem_registro',(SELECT count(*) FROM visitas WHERE situacao IS NULL),
   'clientes_avaliados',(SELECT count(*) FROM clientes),'avancaram',(SELECT count(*) FROM conversao WHERE avancou_em IS NOT NULL),
   'situacoes',(SELECT jsonb_agg(to_jsonb(s)) FROM situacoes s),
   'por_produto',(SELECT COALESCE(jsonb_agg(to_jsonb(x)),'[]'::jsonb) FROM (SELECT COALESCE(empreendimento,'Sem empreendimento') AS nome,count(*) AS visitas,count(*) FILTER(WHERE situacao='quer_avancar') AS quer_avancar FROM visitas GROUP BY empreendimento ORDER BY count(*) DESC) x),
   'por_corretor',(SELECT COALESCE(jsonb_agg(to_jsonb(x)),'[]'::jsonb) FROM (SELECT COALESCE(corretor_nome,'Sem corretor') AS nome,count(*) AS visitas,count(*) FILTER(WHERE situacao='quer_avancar') AS quer_avancar FROM visitas GROUP BY corretor_nome ORDER BY count(*) DESC) x),
   'desatualizados',(SELECT count(*) FROM public.pipeline_leads p JOIN public.pipeline_stages ps ON ps.id=p.stage_id WHERE ps.tipo='pos_visita' AND NOT p.is_teste AND NOT p.arquivado AND p.corretor_id=ANY(v_usuarios) AND (p_produto IS NULL OR p.empreendimento_canonico_id=p_produto) AND p.flag_status->>'situacao_pos_visita' IN ('quer_avancar','vai_pensar','outras_opcoes','sem_interesse') AND greatest((p.flag_status->>'situacao_pos_visita_em')::timestamptz,p.ultimo_toque_at)<=now()-interval '3 days')) INTO v_result;
 RETURN v_result;
END $$;
REVOKE ALL ON FUNCTION public.rpc_termometro_visitas(date,date,uuid,uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.rpc_termometro_visitas(date,date,uuid,uuid,uuid) TO authenticated,service_role;