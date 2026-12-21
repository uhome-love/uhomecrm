CREATE OR REPLACE FUNCTION public.registrar_jornada_negocio(p_lead_id uuid, p_etapa_id uuid, p_dados jsonb, p_mover boolean DEFAULT true)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_lead public.pipeline_leads; v_neg public.negocios; v_emp public.empreendimentos_canonicos; v_tipo text; v_flags jsonb; v_docs jsonb; v_valor numeric; v_unidade text; v_status text; v_previsao date; v_obs text; v_corretor uuid; v_gerente uuid; v_jornada jsonb; v_titulo text; v_nova boolean:=false; v_ganho uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Entre na sua conta.'; END IF;
  SELECT * INTO v_lead FROM public.pipeline_leads WHERE id=p_lead_id FOR UPDATE;
  IF NOT FOUND OR NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'diretor') OR public.can_access_lead(p_lead_id)) THEN RAISE EXCEPTION 'Sem acesso a este cliente.'; END IF;
  IF v_lead.arquivado IS TRUE THEN RAISE EXCEPTION 'Cliente arquivado. Reative antes de iniciar uma negociação.'; END IF;
  SELECT tipo INTO v_tipo FROM public.pipeline_stages WHERE id=p_etapa_id AND ativo AND pipeline_tipo='leads';
  IF v_tipo IS NULL OR v_tipo NOT IN ('proposta','documentacao','contrato_gerado') THEN RAISE EXCEPTION 'Selecione uma etapa da jornada do negócio.'; END IF;
  IF NOT p_mover AND v_lead.stage_id IS DISTINCT FROM p_etapa_id THEN RAISE EXCEPTION 'A etapa mudou. Reabra o cliente antes de salvar.'; END IF;
  IF EXISTS(SELECT 1 FROM public.pipeline_stages WHERE id=v_lead.stage_id AND tipo='venda') THEN
    -- Cliente em Ganho só abre outro negócio por pedido explícito de nova compra; a venda anterior fica intacta.
    IF jsonb_typeof(p_dados) IS DISTINCT FROM 'object' OR COALESCE(p_dados->>'novaCompra','')<>'true' THEN RAISE EXCEPTION 'Venda já assinada. Consulte os dados em Vendas.'; END IF;
    IF NOT p_mover THEN RAISE EXCEPTION 'A etapa mudou. Reabra o cliente antes de salvar.'; END IF;
    SELECT id INTO v_ganho FROM public.negocios WHERE pipeline_lead_id=p_lead_id AND fase='ganho' AND status='ativo' ORDER BY data_assinatura DESC NULLS LAST,created_at DESC LIMIT 1;
    IF v_ganho IS NULL THEN RAISE EXCEPTION 'Este cliente não tem venda assinada ativa.'; END IF;
    IF EXISTS(SELECT 1 FROM public.negocios WHERE pipeline_lead_id=p_lead_id AND status='ativo' AND fase<>'ganho') THEN RAISE EXCEPTION 'Já existe uma negociação em andamento para este cliente.'; END IF;
    v_nova:=true;
  END IF;
  IF jsonb_typeof(p_dados) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Dados da jornada inválidos.'; END IF;
  IF NOT v_nova THEN
  SELECT * INTO v_neg FROM public.negocios WHERE pipeline_lead_id=p_lead_id AND status='ativo' AND (id=v_lead.negocio_id OR (v_lead.negocio_id IS NULL AND fase<>'ganho')) ORDER BY (id=v_lead.negocio_id) DESC NULLS LAST,created_at DESC LIMIT 1 FOR UPDATE;
  IF v_neg.fase='ganho' THEN RAISE EXCEPTION 'Venda já assinada. Reative o cliente para iniciar outro negócio.'; END IF;
  END IF;
  SELECT * INTO v_emp FROM public.empreendimentos_canonicos WHERE id=NULLIF(p_dados->>'empreendimentoId','')::uuid;
  IF NOT FOUND THEN RAISE EXCEPTION 'Selecione um empreendimento oficial.'; END IF;
  v_unidade:=NULLIF(btrim(p_dados->>'unidade'),'');
  v_valor:=NULLIF(p_dados->>'valorProposta','')::numeric;
  IF v_unidade IS NOT NULL AND EXISTS(SELECT 1 FROM public.negocios n WHERE n.pipeline_lead_id=p_lead_id AND n.fase='ganho' AND n.status='ativo' AND n.id IS DISTINCT FROM v_neg.id AND n.empreendimento_canonico_id=v_emp.id AND lower(btrim(n.unidade))=lower(v_unidade)) THEN RAISE EXCEPTION 'Esta unidade já está registrada como venda deste cliente.'; END IF;
  IF v_tipo IN ('proposta','contrato_gerado') AND (v_unidade IS NULL OR v_valor IS NULL OR v_valor<=0) THEN RAISE EXCEPTION 'Informe a unidade e o valor da proposta.'; END IF;
  IF v_valor IS NOT NULL AND (v_valor<0 OR v_valor>999999999 OR v_valor::text IN ('NaN','Infinity','-Infinity')) THEN RAISE EXCEPTION 'Revise o valor da proposta.'; END IF;
  IF length(COALESCE(v_unidade,''))>150 THEN RAISE EXCEPTION 'Revise a unidade.'; END IF;
  v_docs:=COALESCE(p_dados->'documentos','{}'::jsonb);
  IF jsonb_typeof(v_docs) IS DISTINCT FROM 'object' OR EXISTS(SELECT 1 FROM jsonb_each(v_docs) d WHERE d.key NOT IN ('identidade','renda','residencia') OR jsonb_typeof(d.value)<>'boolean') THEN RAISE EXCEPTION 'Conferência documental inválida.'; END IF;
  v_status:=p_dados->>'status';
  IF v_tipo='contrato_gerado' THEN
    IF v_status IS NULL OR v_status NOT IN ('em_confeccao','gerado','em_leitura') THEN RAISE EXCEPTION 'Selecione a situação do contrato.'; END IF;
  ELSE
    IF v_status IS NULL OR v_status NOT IN ('proposta_enviada','proposta_aprovada','aprovacao_bancaria','correspondente_bancario','aprovacao_proprietario','documentacao_enviada') THEN RAISE EXCEPTION 'Selecione a situação da negociação.'; END IF;
  END IF;
  v_obs:=NULLIF(btrim(p_dados->>'observacao'),'');
  IF length(COALESCE(v_obs,''))>5000 THEN RAISE EXCEPTION 'A observação deve ter até 5000 caracteres.'; END IF;
  v_previsao:=NULLIF(p_dados->>'previsaoAssinatura','')::date;
  IF v_neg.id IS NULL THEN
    SELECT id INTO v_corretor FROM public.profiles WHERE user_id=v_lead.corretor_id;
    SELECT id INTO v_gerente FROM public.profiles WHERE user_id=v_lead.gerente_id;
    IF v_corretor IS NULL THEN RAISE EXCEPTION 'Vincule o cliente a um responsável antes de iniciar o negócio.'; END IF;
    INSERT INTO public.negocios(nome_cliente,telefone,pipeline_lead_id,corretor_id,gerente_id,empreendimento,empreendimento_canonico_id,construtora,unidade,vgv_estimado,fase,status,origem)
      VALUES(v_lead.nome,v_lead.telefone,p_lead_id,v_corretor,v_gerente,v_emp.nome,v_emp.id,v_emp.construtora,v_unidade,v_valor,CASE WHEN v_tipo='contrato_gerado' THEN 'contrato' ELSE 'em_negociacao' END,'ativo','pipeline_convertido') RETURNING * INTO v_neg;
  END IF;
  v_jornada:=COALESCE(v_neg.jornada,'{}'::jsonb)||jsonb_build_object('documentos',v_docs,'previsao_assinatura',v_previsao)||CASE WHEN v_nova THEN jsonb_build_object('nova_compra',true,'venda_anterior_id',v_ganho) ELSE '{}'::jsonb END;
  v_flags:=COALESCE(v_lead.flag_status,'{}'::jsonb);
  IF v_nova THEN v_flags:=(v_flags-'status_negociacao'-'status_contrato')||jsonb_build_object('nova_compra',true); END IF;
  IF v_tipo='contrato_gerado' THEN v_flags:=v_flags||jsonb_build_object('status_contrato',v_status);
  ELSE v_flags:=v_flags||jsonb_build_object('status_negociacao',v_status); END IF;
  UPDATE public.negocios SET empreendimento=v_emp.nome,empreendimento_canonico_id=v_emp.id,construtora=v_emp.construtora,
    unidade=v_unidade,proposta_valor=CASE WHEN v_valor>0 THEN v_valor ELSE proposta_valor END,
    vgv_estimado=CASE WHEN v_valor>0 THEN v_valor ELSE vgv_estimado END,
    proposta_situacao=CASE WHEN v_tipo<>'contrato_gerado' THEN v_status ELSE proposta_situacao END,
    contrato_situacao=CASE WHEN v_tipo='contrato_gerado' THEN v_status ELSE contrato_situacao END,
    observacoes=v_obs,jornada=v_jornada,
    fase=CASE WHEN v_tipo='contrato_gerado' THEN 'contrato' ELSE 'em_negociacao' END,updated_at=now() WHERE id=v_neg.id;
  UPDATE public.pipeline_leads SET negocio_id=v_neg.id,flag_status=v_flags,
    stage_id=CASE WHEN p_mover THEN p_etapa_id ELSE stage_id END,
    stage_changed_at=CASE WHEN p_mover AND stage_id IS DISTINCT FROM p_etapa_id THEN now() ELSE stage_changed_at END,
    valor_estimado=CASE WHEN v_valor>0 THEN v_valor ELSE valor_estimado END,ultima_acao_at=now()
    WHERE id=p_lead_id;
  v_titulo:=CASE WHEN v_nova THEN 'Nova compra · ' ELSE '' END||CASE v_tipo WHEN 'proposta' THEN 'Proposta registrada' WHEN 'documentacao' THEN 'Documentação conferida' ELSE 'Contrato atualizado' END;
  IF p_mover AND v_lead.stage_id IS DISTINCT FROM p_etapa_id THEN
    INSERT INTO public.pipeline_historico(pipeline_lead_id,stage_anterior_id,stage_novo_id,movido_por,observacao) VALUES(p_lead_id,v_lead.stage_id,p_etapa_id,auth.uid(),v_titulo||' · '||v_emp.nome||COALESCE(' · Unidade: '||v_unidade,'')||COALESCE(' · '||v_obs,''));
  END IF;
  INSERT INTO public.negocios_atividades(negocio_id,tipo,titulo,descricao,created_by) VALUES(v_neg.id,'jornada',v_titulo,v_emp.nome||COALESCE(' · Unidade: '||v_unidade,'')||COALESCE(' · Valor: '||v_valor::text,'')||' · Situação: '||v_status||COALESCE(' · '||v_obs,''),auth.uid());
  INSERT INTO public.pipeline_atividades(pipeline_lead_id,tipo,titulo,descricao,created_by,responsavel_id) VALUES(p_lead_id,'sistema',v_titulo,v_emp.nome||COALESCE(' · Unidade: '||v_unidade,'')||COALESCE(' · Valor: '||v_valor::text,'')||' · Situação: '||v_status||COALESCE(' · '||v_obs,''),auth.uid(),v_lead.corretor_id);
  RETURN jsonb_build_object('negocio_id',v_neg.id,'stage_id',CASE WHEN p_mover THEN p_etapa_id ELSE v_lead.stage_id END,'nova_compra',v_nova);
END $function$;

CREATE OR REPLACE FUNCTION public.registrar_resultado_visita(p_visita_id uuid, p_dados jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
 v public.visitas; l public.pipeline_leads; v_sit text; v_passo text; v_resultado text; v_obs text;
 v_destino text; v_etapa uuid; v_anterior uuid; v_flags jsonb; v_tarefa text; v_data date;
 v_nova_data date; v_nova_hora time; v_perfil text; v_label text; v_motivo text; v_tipo text;
 v_texto text; v_now timestamptz := now(); v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
 v_snapshot jsonb; v_jornada jsonb; v_nova_visita uuid; v_ja_comprou boolean:=false; v_nova_compra boolean:=false;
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
   v_ja_comprou:=l.arquivado IS NOT TRUE AND v_tipo='venda';
   -- Cliente que já comprou e quer avançar em outra unidade: segue o fluxo normal como nova compra.
   IF v_ja_comprou AND COALESCE(v_resultado,'') NOT IN ('reagendar','nao_compareceu') AND v_sit='quer_avancar' AND v_passo IN ('montar_proposta','juntar_documentos') AND jsonb_typeof(p_dados->'jornada')='object' THEN
     v_nova_compra:=true;
   ELSIF v_ja_comprou AND v_resultado='reagendar' THEN
     v_nova_data:=NULLIF(p_dados->>'nova_data','')::date; v_nova_hora:=NULLIF(p_dados->>'nova_hora','')::time;
     IF v_nova_data IS NULL OR v_nova_hora IS NULL OR (v_nova_data+v_nova_hora) AT TIME ZONE 'America/Sao_Paulo'<=v_now THEN RAISE EXCEPTION 'Selecione data e horário futuros para a visita.'; END IF;
     v_texto:='Reagendada · '||v_obs||' · Cliente já comprou (etapa mantida)';
     UPDATE public.visitas SET resultado_visita='reagendar',status='marcada',data_visita=v_nova_data,hora_visita=v_nova_hora,observacoes=concat_ws(E'\n',NULLIF(observacoes,''),v_texto) WHERE id=v.id;
     INSERT INTO public.pipeline_atividades(pipeline_lead_id,tipo,titulo,descricao,status,created_by,responsavel_id,data)
     VALUES(l.id,'sistema','Visita reagendada',v_texto,'concluida',auth.uid(),v.corretor_id,v_hoje);
     RETURN jsonb_build_object('ok',true,'encerrado',true,'stage_id',l.stage_id);
   ELSIF l.arquivado OR v_tipo IN ('venda','descarte','caiu') THEN
     IF v_resultado='reagendar' THEN RAISE EXCEPTION 'Cliente encerrado. Não é possível reagendar esta visita.'; END IF;
     v_label:=CASE WHEN v_resultado='nao_compareceu' THEN 'Não compareceu' ELSE 'Feedback registrado' END;
     v_texto:=v_label||' · '||v_obs||' · Cliente já encerrado (etapa mantida)';
     UPDATE public.visitas SET resultado_visita=CASE WHEN v_resultado='nao_compareceu' THEN 'nao_compareceu' ELSE COALESCE(resultado_visita,'cliente_encerrado') END,
       status=CASE WHEN v_resultado='nao_compareceu' THEN 'no_show' ELSE 'realizada' END,
       observacoes=concat_ws(E'\n',NULLIF(observacoes,''),v_texto),
       pos_visita_registro=jsonb_build_object('situacao',NULL,'encerrado',true,'registrada_em',v_now,'registrada_por',auth.uid(),'dados',p_dados,'stage_id',l.stage_id)
     WHERE id=v.id;
     INSERT INTO public.pipeline_atividades(pipeline_lead_id,tipo,titulo,descricao,status,created_by,responsavel_id,data)
     VALUES(l.id,'sistema','Visita registrada (cliente encerrado) — '||v_label,v_texto,'concluida',auth.uid(),v.corretor_id,v_hoje);
     RETURN jsonb_build_object('ok',true,'encerrado',true,'stage_id',l.stage_id);
   END IF;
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
     v_jornada:=public.registrar_jornada_negocio(l.id,v_etapa,(p_dados->'jornada')||CASE WHEN v_nova_compra THEN jsonb_build_object('novaCompra',true) ELSE '{}'::jsonb END,true);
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
END $function$;

CREATE OR REPLACE FUNCTION public.encerrar_nova_negociacao(p_lead_id uuid, p_motivo text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_lead public.pipeline_leads; v_neg public.negocios; v_ganho uuid; v_etapa uuid; v_motivo text:=btrim(COALESCE(p_motivo,''));
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Entre na sua conta.'; END IF;
  SELECT * INTO v_lead FROM public.pipeline_leads WHERE id=p_lead_id FOR UPDATE;
  IF NOT FOUND OR NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'diretor') OR public.can_access_lead(p_lead_id)) THEN RAISE EXCEPTION 'Sem acesso a este cliente.'; END IF;
  IF length(v_motivo)<10 OR length(v_motivo)>1000 THEN RAISE EXCEPTION 'Escreva o motivo (10 a 1000 caracteres).'; END IF;
  SELECT * INTO v_neg FROM public.negocios WHERE id=v_lead.negocio_id AND pipeline_lead_id=p_lead_id AND status='ativo' AND fase<>'ganho' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Nenhuma negociação em andamento para encerrar.'; END IF;
  SELECT id INTO v_ganho FROM public.negocios WHERE pipeline_lead_id=p_lead_id AND fase='ganho' AND status='ativo' ORDER BY data_assinatura DESC NULLS LAST,created_at DESC LIMIT 1;
  IF v_ganho IS NULL THEN RAISE EXCEPTION 'Este cliente não tem venda anterior. Use o descarte.'; END IF;
  SELECT id INTO v_etapa FROM public.pipeline_stages WHERE pipeline_tipo='leads' AND tipo='venda' AND ativo ORDER BY ordem LIMIT 1;
  IF v_etapa IS NULL THEN RAISE EXCEPTION 'Etapa Ganho indisponível.'; END IF;
  IF EXISTS(SELECT 1 FROM public.negocios_recebimentos r JOIN public.intermediacoes i ON i.id=r.intermediacao_id WHERE i.negocio_id=v_neg.id AND r.status='recebido') THEN RAISE EXCEPTION 'Esta negociação já tem recebimento confirmado. Fale com o Financeiro.'; END IF;
  UPDATE public.negocios_recebimentos SET status='cancelado',updated_at=now() WHERE status='pendente' AND intermediacao_id IN (SELECT id FROM public.intermediacoes WHERE negocio_id=v_neg.id AND status='ativa');
  UPDATE public.intermediacoes SET status='substituida' WHERE negocio_id=v_neg.id AND status='ativa';
  UPDATE public.negocios SET status='perdido',motivo_queda=v_motivo,updated_at=now() WHERE id=v_neg.id;
  UPDATE public.pipeline_leads SET stage_id=v_etapa,negocio_id=v_ganho,stage_changed_at=now(),
    flag_status=COALESCE(flag_status,'{}'::jsonb)-'status_negociacao'-'status_contrato'-'nova_compra',ultima_acao_at=now() WHERE id=p_lead_id;
  INSERT INTO public.pipeline_historico(pipeline_lead_id,stage_anterior_id,stage_novo_id,movido_por,observacao) VALUES(p_lead_id,v_lead.stage_id,v_etapa,auth.uid(),'Nova compra encerrada · '||COALESCE(v_neg.empreendimento,'')||COALESCE(' · Unidade: '||v_neg.unidade,'')||' · '||v_motivo);
  INSERT INTO public.negocios_atividades(negocio_id,tipo,titulo,descricao,created_by) VALUES(v_neg.id,'negociacao_encerrada','Nova compra encerrada',v_motivo,auth.uid());
  INSERT INTO public.pipeline_atividades(pipeline_lead_id,tipo,titulo,descricao,status,created_by,responsavel_id) VALUES(p_lead_id,'sistema','Nova compra encerrada',COALESCE(v_neg.empreendimento,'')||COALESCE(' · Unidade: '||v_neg.unidade,'')||' · '||v_motivo||' · Cliente segue em Ganho com a venda anterior.','concluida',auth.uid(),v_lead.corretor_id);
  RETURN jsonb_build_object('ok',true,'negocio_id',v_neg.id,'venda_id',v_ganho,'stage_id',v_etapa);
END $function$;
REVOKE ALL ON FUNCTION public.encerrar_nova_negociacao(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.encerrar_nova_negociacao(uuid,text) TO authenticated, service_role;
COMMENT ON FUNCTION public.encerrar_nova_negociacao(uuid,text) IS 'Cliente que já comprou não pode ser descartado: encerra só a nova negociação e devolve o cliente ao Ganho com a venda anterior.';

CREATE OR REPLACE FUNCTION public.venda_intermediacoes(p_lead_id uuid)
 RETURNS TABLE(id uuid, comprador_nome text, empreendimento text, unidade text, vgv numeric, filename text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_atual uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'diretor') OR public.can_access_lead(p_lead_id)) THEN RAISE EXCEPTION 'Sem acesso a este cliente.'; END IF;
  SELECT negocio_id INTO v_atual FROM public.pipeline_leads WHERE pipeline_leads.id=p_lead_id;
  -- Intermediação de outra venda já assinada do mesmo cliente não é opção para a compra atual.
  RETURN QUERY SELECT i.id,i.comprador_nome,i.empreendimento,i.unidade,i.vgv,i.filename FROM public.intermediacoes i
    WHERE i.status='ativa' AND (i.pipeline_lead_id=p_lead_id OR i.negocio_id IN (SELECT n.id FROM public.negocios n WHERE n.pipeline_lead_id=p_lead_id AND n.status='ativo'))
      AND NOT EXISTS(SELECT 1 FROM public.negocios g WHERE g.id=i.negocio_id AND g.fase='ganho' AND g.id IS DISTINCT FROM v_atual)
    ORDER BY i.created_at DESC;
END $function$;
