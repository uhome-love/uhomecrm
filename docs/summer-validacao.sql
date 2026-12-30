-- Validação do quiz e dos prêmios da equipe do Summer 2027.
-- Rodado em 30/12/2026: corretor não libera; fechado não abre; liberado com prêmio; 5 perguntas sem gabarito; 5/5; segundo envio e reabertura recusados;
-- empate decidido pelo tempo; gerente fora do ranking; encerrado não abre; semana 7 com 10 perguntas das semanas 2 a 6, iguais para todos;
-- corretor e gerente leem 0 perguntas; gerente só cria prêmio dele; corretor de outra equipe não vê; outro gerente não edita; meta de outro negada.
-- Roda tudo dentro de um bloco que SEMPRE termina em erro: nada fica gravado (o resultado vem na mensagem).
do $$
declare
  r text := '';
  g1 uuid := 'fb61ecda-5c4b-49d7-bda7-ccf9b589da07'; -- gerente Bruno
  g2 uuid := 'b3a1c3a4-f109-40ae-b5d4-15eff3a541ab'; -- gerente Gabriel
  a uuid; b uuid; c uuid; -- a, b: corretores da equipe do g1; c: corretor da equipe do g2
  j jsonb; ja jsonb; jb jsonb; resp jsonb; n int; txt text; ids1 text; ids2 text;
begin
  select tm.user_id into a from team_members tm where tm.gerente_id = g1 and tm.status = 'ativo' and tm.user_id <> g1
    and not exists (select 1 from user_roles ur where ur.user_id = tm.user_id and ur.role in ('gestor','admin','diretor')) order by tm.user_id limit 1;
  select tm.user_id into b from team_members tm where tm.gerente_id = g1 and tm.status = 'ativo' and tm.user_id not in (g1, a)
    and not exists (select 1 from user_roles ur where ur.user_id = tm.user_id and ur.role in ('gestor','admin','diretor')) order by tm.user_id limit 1;
  select tm.user_id into c from team_members tm where tm.gerente_id = g2 and tm.status = 'ativo' and tm.user_id <> g2
    and not exists (select 1 from user_roles ur where ur.user_id = tm.user_id and ur.role in ('gestor','admin','diretor')) order by tm.user_id limit 1;
  if a is null or b is null or c is null then raise exception 'RESULTADO sem usuarios para o teste'; end if;

  -- 1. corretor não libera
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  begin perform summer_quiz_liberar(1, 'x'); r := r || '1 FALHOU: corretor liberou | ';
  exception when others then r := r || '1 ok corretor nao libera (' || sqlerrm || ') | '; end;
  -- 1b. quiz fechado não abre
  begin perform summer_quiz_abrir(1); r := r || '1b FALHOU | ';
  exception when others then r := r || '1b ok fechado nao abre | '; end;

  -- 2. gerente libera com prêmio
  perform set_config('request.jwt.claims', json_build_object('sub', g1, 'role', 'authenticated')::text, true);
  perform summer_quiz_liberar(1, 'Vale-jantar');
  select status || '/' || cardinality(perguntas_ids) || '/' || premio into txt from summer_quiz_semanas where semana = 1;
  r := r || '2 semana1=' || txt || ' | ';

  -- 3. A abre: sem gabarito
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  ja := summer_quiz_abrir(1);
  r := r || '3 perguntas=' || jsonb_array_length(ja->'perguntas') || ' tem_correta=' || (ja::text like '%correta%')::text || ' | ';
  -- 4. A envia tudo certo
  select jsonb_object_agg(p.id::text, p.correta) into resp from summer_quiz_perguntas p where p.semana_origem = 1;
  j := summer_quiz_enviar(1, resp);
  r := r || '4 A acertos=' || (j->>'acertos') || '/' || (j->>'total') || ' | ';
  -- 5/6. segunda tentativa recusada
  begin perform summer_quiz_enviar(1, resp); r := r || '5 FALHOU | ';
  exception when others then r := r || '5 ok segundo envio recusado | '; end;
  begin perform summer_quiz_abrir(1); r := r || '6 FALHOU | ';
  exception when others then r := r || '6 ok reabrir recusado | '; end;

  -- 7. B empata nos acertos, mas demora mais
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  jb := summer_quiz_abrir(1);
  perform pg_sleep(1.2);
  j := summer_quiz_enviar(1, resp);
  -- 8. gerente responde e fica fora do ranking
  perform set_config('request.jwt.claims', json_build_object('sub', g1, 'role', 'authenticated')::text, true);
  perform summer_quiz_abrir(1);
  perform summer_quiz_enviar(1, resp);
  select count(*), string_agg(posicao || ':' || acertos || ':' || (tempo_ms > 1000)::text, ',' order by posicao) into n, txt from summer_quiz_ranking(1);
  r := r || '7/8 ranking linhas=' || n || ' [' || txt || '] primeiro_e_A=' ||
       (select (rk.tempo_ms = ra.tempo_ms)::text from summer_quiz_ranking(1) rk, summer_quiz_respostas ra where rk.posicao = 1 and ra.semana = 1 and ra.user_id = a) || ' | ';

  -- 9. encerrado: ninguém mais abre nem envia
  perform summer_quiz_encerrar(1);
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  begin perform summer_quiz_abrir(1); r := r || '9 FALHOU | ';
  exception when others then r := r || '9 ok encerrado nao abre | '; end;

  -- 10. semana 7: sorteio único, igual para todos
  perform set_config('request.jwt.claims', json_build_object('sub', g1, 'role', 'authenticated')::text, true);
  perform summer_quiz_liberar(7, null);
  select cardinality(perguntas_ids) into n from summer_quiz_semanas where semana = 7;
  select count(*) filter (where p.semana_origem between 2 and 6) || '/' || count(*) into txt
    from summer_quiz_perguntas p where p.id = any((select perguntas_ids from summer_quiz_semanas where semana = 7)::uuid[]);
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  select string_agg(x->>'id', ',') into ids1 from jsonb_array_elements(summer_quiz_abrir(7)->'perguntas') x;
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  select string_agg(x->>'id', ',') into ids2 from jsonb_array_elements(summer_quiz_abrir(7)->'perguntas') x;
  r := r || '10 semana7 perguntas=' || n || ' das_semanas_2a6=' || txt || ' iguais=' || (ids1 = ids2)::text ||
       ' premio=' || coalesce((select premio from summer_quiz_semanas where semana = 7), '(vazio)') || ' | ';

  -- 11. acesso direto às tabelas como usuário comum
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  select count(*) into n from summer_quiz_perguntas;
  r := r || '11 corretor le perguntas=' || n;
  select count(*) into n from summer_quiz_respostas;
  r := r || ' ve_respostas=' || n;
  begin update summer_quiz_respostas set acertos = 99 where user_id = a; r := r || ' UPDATE PASSOU';
  exception when others then r := r || ' update negado'; end;
  begin insert into summer_quiz_respostas (semana, user_id) values (2, a); r := r || ' INSERT PASSOU';
  exception when others then r := r || ' insert negado'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', g1, 'role', 'authenticated')::text, true);
  select count(*) into n from summer_quiz_perguntas;
  r := r || ' gerente le perguntas=' || n || ' | ';

  -- 12. prêmios da equipe
  insert into summer_premios_equipe (gerente_id, titulo) values (g1, 'Premio teste');
  begin insert into summer_premios_equipe (gerente_id, titulo) values (g2, 'De outro'); r := r || '12 FALHOU gerente criou para outra equipe';
  exception when others then r := r || '12 ok gerente so cria o dele'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  select count(*) into n from summer_premios_equipe where titulo = 'Premio teste';
  r := r || ' corretor_da_equipe_ve=' || n;
  begin insert into summer_premios_equipe (gerente_id, titulo) values (a, 'x'); r := r || ' CORRETOR CRIOU';
  exception when others then r := r || ' corretor nao cria'; end;
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  select count(*) into n from summer_premios_equipe where titulo = 'Premio teste';
  r := r || ' corretor_outra_equipe_ve=' || n;
  perform set_config('request.jwt.claims', json_build_object('sub', g2, 'role', 'authenticated')::text, true);
  update summer_premios_equipe set titulo = 'hack' where titulo = 'Premio teste';
  get diagnostics n = row_count;
  r := r || ' outro_gerente_edita=' || n;
  -- metas: corretor grava a própria, não a de outro
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  insert into campanha_summer_metas (user_id, meta_vgv) values (a, 2000000);
  begin insert into campanha_summer_metas (user_id, meta_vgv) values (b, 1); r := r || ' META DE OUTRO PASSOU';
  exception when others then r := r || ' meta de outro negada'; end;
  reset role;

  raise exception 'RESULTADO %', r;
end $$;
