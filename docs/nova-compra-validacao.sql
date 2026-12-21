-- Conferência da nova compra de cliente em Ganho (rodada em 21/12/2026, tudo revertido pelo RAISE final).
-- Resultado: 1 bloqueia sem pedido explícito; 2 bloqueia unidade repetida; 3 reagendar mantém Ganho; 4 visita abre nova compra e venda anterior fica intacta;
-- 5 não cria segunda negociação; 6 intermediação da venda anterior não é oferecida; 7 descarte segue bloqueado; 8 encerrar devolve ao Ganho; 9 pode abrir de novo.
-- Obs.: ao rodar de novo, renomeie a variável G para GID e o apelido g para ng (ambiguidade no PL/pgSQL).
DO $$
DECLARE r text:=''; L uuid:='fd70b4d3-14f6-426a-aff4-57c41d9f60dc'; V uuid:='e5c6c690-a409-42b8-a6a1-0c9e53a7acd2';
 G uuid:='4ea8ea72-b59b-4a96-abdf-5e026260f5bf'; DOCS uuid:='7a23ef4a-2df8-4434-9753-750df75c6dfc'; PROP uuid:='de6cee2f-8dda-4e60-a4e2-6b7f21aeae96';
 SKY uuid:='00883e04-1912-4e43-8c29-a002ead02e8b'; CJW uuid:='fa06971e-f446-42ed-9d39-1527f50d9c05'; x jsonb; antes jsonb; t text; nid uuid; n int;
BEGIN
 PERFORM set_config('request.jwt.claims',json_build_object('sub','71f49b1f-214f-46c1-aa1b-80d509b72963','role','authenticated')::text,true);
 PERFORM set_config('request.jwt.claim.sub','71f49b1f-214f-46c1-aa1b-80d509b72963',true);
 SELECT to_jsonb(g)-'updated_at' INTO antes FROM public.negocios g WHERE id=G;
 -- 1 sem pedido explícito continua bloqueado
 BEGIN PERFORM public.registrar_jornada_negocio(L,PROP,jsonb_build_object('empreendimentoId',CJW,'unidade','101','valorProposta',300000,'status','proposta_enviada'),true); r:=r||'1 FALHOU (passou sem flag) | ';
 EXCEPTION WHEN OTHERS THEN r:=r||'1 ok: '||SQLERRM||' | '; END;
 -- 2 mesma unidade da venda assinada
 BEGIN PERFORM public.registrar_jornada_negocio(L,PROP,jsonb_build_object('novaCompra',true,'empreendimentoId',SKY,'unidade',' 820 ','valorProposta',371000,'status','proposta_enviada'),true); r:=r||'2 FALHOU | ';
 EXCEPTION WHEN OTHERS THEN r:=r||'2 ok: '||SQLERRM||' | '; END;
 -- 3 reagendar visita de quem já comprou mantém Ganho (revertido em sub-bloco)
 BEGIN
   x:=public.registrar_resultado_visita(V,jsonb_build_object('resultado','reagendar','observacoes','Cliente pediu outro dia','nova_data',((now() AT TIME ZONE 'America/Sao_Paulo')::date+2)::text,'nova_hora','10:00'));
   SELECT s.tipo INTO t FROM public.pipeline_leads p JOIN public.pipeline_stages s ON s.id=p.stage_id WHERE p.id=L;
   r:=r||'3 reagendar etapa='||t||' '||x::text||' | ';
   RAISE EXCEPTION 'desfaz';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'desfaz' THEN r:=r||'3 ERRO '||SQLERRM||' | '; END IF; END;
 -- 4 visita abre nova compra em Documentação
 x:=public.registrar_resultado_visita(V,jsonb_build_object('resultado','gostou_quer_proposta','observacoes','Gostou muito do Connect e quer fechar','situacao','quer_avancar','passo_id','juntar_documentos','destino_tipo','documentacao',
   'jornada',jsonb_build_object('empreendimentoId',CJW,'unidade','','valorProposta',0,'status','documentacao_enviada','documentos',jsonb_build_object('identidade',true,'renda',false,'residencia',false),'previsaoAssinatura',null,'observacao','')));
 SELECT s.tipo,p.negocio_id INTO t,nid FROM public.pipeline_leads p JOIN public.pipeline_stages s ON s.id=p.stage_id WHERE p.id=L;
 r:=r||'4 etapa='||t||' novo='||(nid<>G)::text||' flag='||COALESCE((SELECT flag_status->>'nova_compra' FROM public.pipeline_leads WHERE id=L),'-')||' visita='||(SELECT status FROM public.visitas WHERE id=V)||' | ';
 IF (SELECT to_jsonb(g)-'updated_at' FROM public.negocios g WHERE id=G) IS DISTINCT FROM antes THEN r:=r||'4 VENDA ANTERIOR MUDOU | '; ELSE r:=r||'4 venda anterior intacta | '; END IF;
 -- 5 segunda negociação ao mesmo tempo não nasce: avançar para proposta usa a mesma
 x:=public.registrar_jornada_negocio(L,PROP,jsonb_build_object('novaCompra',true,'empreendimentoId',CJW,'unidade','1203','valorProposta',420000,'status','proposta_enviada'),true);
 SELECT count(*) INTO n FROM public.negocios WHERE pipeline_lead_id=L AND status='ativo';
 r:=r||'5 mesmo negocio='||((x->>'negocio_id')::uuid=nid)::text||' ativos='||n||' | ';
 -- 6 intermediação da venda anterior não aparece para a nova compra
 SELECT count(*) INTO n FROM public.venda_intermediacoes(L);
 r:=r||'6 intermediacoes oferecidas='||n||' | ';
 -- 7 descarte continua bloqueado
 BEGIN UPDATE public.pipeline_leads SET arquivado=true WHERE id=L; r:=r||'7 FALHOU | ';
 EXCEPTION WHEN OTHERS THEN r:=r||'7 ok: '||SQLERRM||' | '; END;
 -- 8 encerrar devolve ao Ganho
 x:=public.encerrar_nova_negociacao(L,'Cliente desistiu da segunda unidade');
 SELECT s.tipo,p.negocio_id INTO t,nid FROM public.pipeline_leads p JOIN public.pipeline_stages s ON s.id=p.stage_id WHERE p.id=L;
 r:=r||'8 etapa='||t||' volta venda='||(nid=G)::text||' perdido='||(SELECT status FROM public.negocios WHERE id=(x->>'negocio_id')::uuid)||' | ';
 IF (SELECT to_jsonb(g)-'updated_at' FROM public.negocios g WHERE id=G) IS DISTINCT FROM antes THEN r:=r||'8 VENDA ANTERIOR MUDOU | '; ELSE r:=r||'8 venda anterior intacta | '; END IF;
 -- 9 pode abrir de novo depois de encerrar
 x:=public.registrar_jornada_negocio(L,PROP,jsonb_build_object('novaCompra',true,'empreendimentoId',CJW,'unidade','1203','valorProposta',420000,'status','proposta_enviada'),true);
 r:=r||'9 nova de novo='||(x->>'nova_compra')||' ganhos ativos='||(SELECT count(*) FROM public.negocios WHERE pipeline_lead_id=L AND fase='ganho' AND status='ativo');
 RAISE EXCEPTION 'RESULTADO (revertido): %',r;
END $$;
