-- Regression checks for the single exception; no persistent data changes.
DO $$
DECLARE base public.negocios; candidato public.negocios; i int; bloqueou boolean;
BEGIN
 SELECT * INTO STRICT base FROM public.negocios WHERE id='873f48c8-1545-4e50-ae3e-ffda2879981d';
 IF NOT public.venda_ato_excecao_autorizada(base) THEN RAISE EXCEPTION 'AWA autorizado não foi reconhecido'; END IF;
 PERFORM public.validar_venda_completa(base);
 -- Each immutable identifier/amount/date must keep other sales subject to proof.
 FOR i IN 1..5 LOOP
   candidato:=base;
   CASE i
     WHEN 1 THEN candidato.id:=gen_random_uuid();
     WHEN 2 THEN candidato.vgv_final:=379101;
     WHEN 3 THEN candidato.data_assinatura:=DATE '2026-09-19';
     WHEN 4 THEN candidato.corretor_id:='895bd565-efa8-4c2e-bb79-c1510215f07c';
     WHEN 5 THEN candidato.unidade:='1909';
   END CASE;
   IF public.venda_ato_excecao_autorizada(candidato) THEN RAISE EXCEPTION 'Dispensa indevida: caso %',i; END IF;
 END LOOP;
 candidato:=base; candidato.vgv_final:=379101; bloqueou:=false;
 BEGIN PERFORM public.validar_venda_completa(candidato);
 EXCEPTION WHEN OTHERS THEN IF SQLERRM='Anexe o comprovante do ato deste cliente.' THEN bloqueou:=true; ELSE RAISE; END IF; END;
 IF NOT bloqueou THEN RAISE EXCEPTION 'Outra venda sem comprovante passou'; END IF;
 candidato:=base; candidato.intermediacao_id:=NULL; bloqueou:=false;
 BEGIN PERFORM public.validar_venda_completa(candidato);
 EXCEPTION WHEN OTHERS THEN IF SQLERRM='Anexe uma intermediação ativa vinculada a este cliente e negócio.' THEN bloqueou:=true; ELSE RAISE; END IF; END;
 IF NOT bloqueou THEN RAISE EXCEPTION 'AWA sem intermediação passou'; END IF;
 IF (SELECT count(*) FROM public.negocios WHERE pipeline_lead_id=base.pipeline_lead_id AND fase='ganho' AND status='ativo')<>2 THEN RAISE EXCEPTION 'As duas compras não estão preservadas'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.negocios WHERE id='4eb3b379-5a1a-4f8c-843f-2201efa7a8f5' AND data_assinatura='2026-05-19' AND vgv_final=433869 AND empreendimento='Shift') THEN RAISE EXCEPTION 'Shift alterado'; END IF;
END $$;
