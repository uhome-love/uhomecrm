-- Campanha Summer Uhome 2027: só acrescenta tabelas e funções. Remover: ver docs/campanhas/summer-2027.md
-- 1) Metas (espelho de campanha_natal_metas)
create table public.campanha_summer_metas (
  user_id uuid primary key,
  meta_vgv numeric not null default 1000000,
  meta_visitas_semana integer not null default 3,
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.campanha_summer_metas to authenticated;
grant all on public.campanha_summer_metas to service_role;
alter table public.campanha_summer_metas enable row level security;
create policy "summer metas: dono le" on public.campanha_summer_metas for select to authenticated using (auth.uid() = user_id);
create policy "summer metas: gestor le equipe" on public.campanha_summer_metas for select to authenticated
  using (exists (select 1 from public.team_members tm where tm.gerente_id = auth.uid() and tm.user_id = campanha_summer_metas.user_id and tm.status = 'ativo'));
create policy "summer metas: direcao le tudo" on public.campanha_summer_metas for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role) or public.has_role(auth.uid(), 'diretor'::public.app_role));
create policy "summer metas: dono insere" on public.campanha_summer_metas for insert to authenticated with check (auth.uid() = user_id);
create policy "summer metas: dono altera" on public.campanha_summer_metas for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2) Quiz
create table public.summer_quiz_semanas (
  semana int primary key,
  tema text not null,
  inicio date not null,
  sortear_de int[],
  sortear_qtd int,
  status text not null default 'fechado' check (status in ('fechado','aberto','encerrado')),
  premio text check (premio is null or char_length(premio) <= 200),
  perguntas_ids uuid[] not null default '{}',
  aberto_em timestamptz, aberto_por uuid, encerrado_em timestamptz, encerrado_por uuid
);
create table public.summer_quiz_perguntas (
  id uuid primary key default gen_random_uuid(),
  semana_origem int not null references public.summer_quiz_semanas(semana),
  ordem int not null,
  pergunta text not null,
  opcoes jsonb not null,
  correta text not null
);
create index summer_quiz_perguntas_semana_idx on public.summer_quiz_perguntas (semana_origem);
create table public.summer_quiz_respostas (
  id uuid primary key default gen_random_uuid(),
  semana int not null references public.summer_quiz_semanas(semana),
  user_id uuid not null,
  iniciado_em timestamptz not null default now(),
  enviado_em timestamptz,
  respostas jsonb,
  acertos int, total int, tempo_ms int,
  unique (semana, user_id)
);
create index summer_quiz_respostas_user_idx on public.summer_quiz_respostas (user_id);
grant select on public.summer_quiz_semanas, public.summer_quiz_perguntas, public.summer_quiz_respostas to authenticated;
grant all on public.summer_quiz_semanas, public.summer_quiz_perguntas, public.summer_quiz_respostas to service_role;
alter table public.summer_quiz_semanas enable row level security;
alter table public.summer_quiz_perguntas enable row level security;
alter table public.summer_quiz_respostas enable row level security;
create policy summer_quiz_semanas_ler on public.summer_quiz_semanas for select to authenticated using (true);
create policy summer_quiz_perguntas_direcao on public.summer_quiz_perguntas for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'::public.app_role)) or (select public.has_role((select auth.uid()), 'diretor'::public.app_role)));
create policy summer_quiz_respostas_dono on public.summer_quiz_respostas for select to authenticated using (user_id = (select auth.uid()));
-- sem política de escrita: toda gravação do quiz passa pelas funções abaixo

-- 3) Prêmios da equipe
create table public.summer_premios_equipe (
  id uuid primary key default gen_random_uuid(),
  gerente_id uuid not null,
  titulo text not null check (char_length(titulo) between 1 and 120),
  descricao text check (descricao is null or char_length(descricao) <= 600),
  criterio text check (criterio is null or char_length(criterio) <= 300),
  status text not null default 'ativo' check (status in ('ativo','encerrado')),
  encerrado_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index summer_premios_equipe_gerente_idx on public.summer_premios_equipe (gerente_id, created_at desc);
grant select, insert, update on public.summer_premios_equipe to authenticated;
grant all on public.summer_premios_equipe to service_role;
alter table public.summer_premios_equipe enable row level security;
create policy summer_premios_ler on public.summer_premios_equipe for select to authenticated using (
  gerente_id = (select auth.uid())
  or gerente_id in (select tm.gerente_id from public.team_members tm where tm.user_id = (select auth.uid()) and tm.status = 'ativo')
  or (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  or (select public.has_role((select auth.uid()), 'diretor'::public.app_role)));
create policy summer_premios_criar on public.summer_premios_equipe for insert to authenticated
  with check (gerente_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'gestor'::public.app_role)));
create policy summer_premios_editar on public.summer_premios_equipe for update to authenticated
  using (gerente_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'gestor'::public.app_role)))
  with check (gerente_id = (select auth.uid()));
-- sem DELETE: prêmio é encerrado, não apagado

-- 4) Funções
create or replace function public.summer_pode_gerir() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists (
    select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role in ('gestor','admin','diretor'));
$$;

-- Placar da TV: só totais, sem cliente e sem valor por venda.
create or replace function public.rpc_placar_summer() returns jsonb
language sql stable security definer set search_path = public as $$
  with hoje as (select (now() at time zone 'America/Sao_Paulo')::date as d),
  seg as (select d - ((extract(isodow from d)::int) - 1) as s, d from hoje),
  fim as (select least(d, date '2027-02-28') as f from hoje),
  v as (select vv.negocio_id, vv.gerente_auth_id, vv.equipe, vv.vgv_rateado
          from public.v_fato_venda vv, fim
         where vv.data_assinatura between date '2027-01-04' and fim.f),
  eq as (
    select case when v.equipe is null or v.equipe = 'Sem equipe' then null else v.gerente_auth_id end as gerente_id,
           max(case when v.equipe = 'Sem equipe' then null else v.equipe end) as equipe,
           coalesce(sum(v.vgv_rateado), 0) as vgv,
           count(distinct v.negocio_id) as vendas
      from v group by 1),
  top as (
    select vi.corretor_auth_id,
           split_part(trim(max(vi.corretor_nome)), ' ', 1) ||
             case when array_length(regexp_split_to_array(trim(max(vi.corretor_nome)), '\s+'), 1) > 1
                  then ' ' || left((regexp_split_to_array(trim(max(vi.corretor_nome)), '\s+'))[array_length(regexp_split_to_array(trim(max(vi.corretor_nome)), '\s+'), 1)], 1) || '.'
                  else '' end as nome,
           max(vi.equipe) as equipe,
           count(*) as n
      from public.v_fato_visita vi, seg
     where vi.conta_realizada and vi.data_visita between seg.s and seg.d
       and vi.data_visita between date '2027-01-04' and date '2027-02-28'
       and vi.corretor_auth_id is not null
     group by vi.corretor_auth_id
     order by n desc, nome
     limit 3)
  select jsonb_build_object(
    'vgv_campanha', coalesce((select sum(vgv_rateado) from v), 0),
    'vendas', coalesce((select count(distinct negocio_id) from v), 0),
    'equipes', coalesce((select jsonb_agg(jsonb_build_object('gerente_id', gerente_id, 'equipe', equipe, 'vgv', vgv, 'vendas', vendas) order by vgv desc) from eq), '[]'::jsonb),
    'top_semana', coalesce((select jsonb_agg(jsonb_build_object('nome', nome, 'equipe', equipe, 'n', n) order by n desc, nome) from top), '[]'::jsonb));
$$;

-- Mural e comemoração: vendas da campanha, sem valores e sem cliente.
create or replace function public.summer_mural_vendas()
returns table(negocio_id uuid, data_assinatura date, empreendimento text, assinado_em timestamptz, corretores jsonb, equipe text, gerente_id uuid)
language sql stable security definer set search_path = public as $$
  select n.id, n.data_assinatura,
    coalesce(e.nome, n.empreendimento, 'Imóvel'),
    coalesce(n.fase_changed_at, n.data_assinatura::timestamptz),
    (select jsonb_agg(jsonb_build_object('nome', p.nome, 'foto', coalesce(p.avatar_url, p.avatar_gamificado_url)) order by x.ord)
       from (select n.auth_user_id uid, 0 ord
             union select pp.corretor_parceiro_id, 1 from public.pipeline_parcerias pp
               where pp.pipeline_lead_id = n.pipeline_lead_id and pp.status = 'ativa' and pp.corretor_parceiro_id <> n.auth_user_id
             union select pp.corretor_principal_id, 1 from public.pipeline_parcerias pp
               where pp.pipeline_lead_id = n.pipeline_lead_id and pp.status = 'ativa' and pp.corretor_principal_id <> n.auth_user_id) x
       join public.profiles p on p.user_id = x.uid),
    (select 'Equipe ' || split_part(g.nome, ' ', 1) from public.profiles g where g.user_id = n.equipe_gerente_auth_id),
    n.equipe_gerente_auth_id
  from public.negocios n
  left join public.empreendimentos_canonicos e on e.id = n.empreendimento_canonico_id
  where auth.uid() is not null
    and n.fase in ('ganho','vendido') and n.distrato_em is null
    and n.data_assinatura between date '2027-01-04' and date '2027-02-28'
  order by n.data_assinatura desc, n.fase_changed_at desc nulls last
  limit 300;
$$;

create or replace function public.summer_quiz_estado() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'pode_gerir', public.summer_pode_gerir(),
    'semanas', coalesce((
      select jsonb_agg(jsonb_build_object(
        'semana', s.semana, 'tema', s.tema, 'inicio', s.inicio, 'status', s.status, 'premio', s.premio,
        'total', case when s.sortear_qtd is not null then s.sortear_qtd
                      else (select count(*) from public.summer_quiz_perguntas p where p.semana_origem = s.semana) end,
        'meu', (select jsonb_build_object('enviado', r.enviado_em is not null, 'acertos', r.acertos, 'total', r.total, 'tempo_ms', r.tempo_ms)
                  from public.summer_quiz_respostas r where r.semana = s.semana and r.user_id = auth.uid())
      ) order by s.semana)
      from public.summer_quiz_semanas s), '[]'::jsonb))
  where auth.uid() is not null;
$$;

create or replace function public.summer_quiz_liberar(p_semana int, p_premio text default null) returns void
language plpgsql security definer set search_path = public as $$
declare s public.summer_quiz_semanas%rowtype; ids uuid[];
begin
  if not public.summer_pode_gerir() then raise exception 'Só gerente, diretora ou admin libera o quiz.' using errcode = '42501'; end if;
  select * into s from public.summer_quiz_semanas where semana = p_semana for update;
  if not found then raise exception 'Semana não encontrada.'; end if;
  if s.status <> 'fechado' then raise exception 'Este quiz já foi liberado.'; end if;
  if s.sortear_de is not null then
    select array_agg(x.id) into ids from (
      select p.id from public.summer_quiz_perguntas p where p.semana_origem = any(s.sortear_de)
       order by random() limit s.sortear_qtd) x;
  else
    select array_agg(p.id order by p.ordem) into ids from public.summer_quiz_perguntas p where p.semana_origem = p_semana;
  end if;
  if ids is null or cardinality(ids) = 0 then raise exception 'Semana sem perguntas.'; end if;
  update public.summer_quiz_semanas
     set status = 'aberto', perguntas_ids = ids, aberto_em = now(), aberto_por = auth.uid(),
         premio = coalesce(nullif(btrim(left(p_premio, 200)), ''), premio)
   where semana = p_semana;
end $$;

create or replace function public.summer_quiz_premio(p_semana int, p_premio text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.summer_pode_gerir() then raise exception 'Só gerente, diretora ou admin define o prêmio.' using errcode = '42501'; end if;
  update public.summer_quiz_semanas set premio = nullif(btrim(left(p_premio, 200)), '') where semana = p_semana;
  if not found then raise exception 'Semana não encontrada.'; end if;
end $$;

create or replace function public.summer_quiz_encerrar(p_semana int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.summer_pode_gerir() then raise exception 'Só gerente, diretora ou admin encerra o quiz.' using errcode = '42501'; end if;
  update public.summer_quiz_semanas set status = 'encerrado', encerrado_em = now(), encerrado_por = auth.uid()
   where semana = p_semana and status = 'aberto';
  if not found then raise exception 'Este quiz não está aberto.'; end if;
end $$;

-- Abre a tentativa: o relógio começa aqui, no servidor. Nunca devolve a resposta certa.
create or replace function public.summer_quiz_abrir(p_semana int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s public.summer_quiz_semanas%rowtype; r public.summer_quiz_respostas%rowtype;
begin
  if uid is null then raise exception 'Faça login.' using errcode = '42501'; end if;
  select * into s from public.summer_quiz_semanas where semana = p_semana;
  if not found or s.status <> 'aberto' then raise exception 'Este quiz não está aberto.'; end if;
  insert into public.summer_quiz_respostas (semana, user_id) values (p_semana, uid) on conflict (semana, user_id) do nothing;
  select * into r from public.summer_quiz_respostas where semana = p_semana and user_id = uid;
  if r.enviado_em is not null then raise exception 'Você já respondeu este quiz.'; end if;
  return jsonb_build_object(
    'semana', s.semana, 'tema', s.tema, 'iniciado_em', r.iniciado_em,
    'perguntas', (
      select jsonb_agg(jsonb_build_object(
               'id', p.id, 'pergunta', p.pergunta,
               'opcoes', (select jsonb_agg(o.v order by md5(uid::text || p.id::text || o.v))
                            from jsonb_array_elements_text(p.opcoes) o(v)))
             order by array_position(s.perguntas_ids, p.id))
        from public.summer_quiz_perguntas p where p.id = any(s.perguntas_ids)));
end $$;

-- Envia uma única vez: nota e tempo calculados aqui; só então o gabarito é devolvido.
create or replace function public.summer_quiz_enviar(p_semana int, p_respostas jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s public.summer_quiz_semanas%rowtype; r public.summer_quiz_respostas%rowtype;
        v_acertos int; v_total int; v_tempo int; v_gab jsonb;
begin
  if uid is null then raise exception 'Faça login.' using errcode = '42501'; end if;
  if p_respostas is null or jsonb_typeof(p_respostas) <> 'object' then raise exception 'Respostas inválidas.'; end if;
  select * into s from public.summer_quiz_semanas where semana = p_semana;
  if not found or s.status <> 'aberto' then raise exception 'Este quiz já foi encerrado.'; end if;
  select * into r from public.summer_quiz_respostas where semana = p_semana and user_id = uid for update;
  if not found then raise exception 'Abra o quiz antes de responder.'; end if;
  if r.enviado_em is not null then raise exception 'Você já respondeu este quiz.'; end if;
  select count(*) filter (where p_respostas ->> p.id::text = p.correta), count(*),
         jsonb_agg(jsonb_build_object('id', p.id, 'correta', p.correta, 'sua', p_respostas ->> p.id::text)
                   order by array_position(s.perguntas_ids, p.id))
    into v_acertos, v_total, v_gab
    from public.summer_quiz_perguntas p where p.id = any(s.perguntas_ids);
  v_tempo := least(2147483647, floor(extract(epoch from (clock_timestamp() - r.iniciado_em)) * 1000))::int;
  update public.summer_quiz_respostas
     set enviado_em = clock_timestamp(), acertos = v_acertos, total = v_total, tempo_ms = v_tempo,
         respostas = (select coalesce(jsonb_object_agg(k, left(v, 300)), '{}'::jsonb)
                        from jsonb_each_text(p_respostas) e(k, v) where k = any(select x::text from unnest(s.perguntas_ids) x))
   where id = r.id;
  return jsonb_build_object('acertos', v_acertos, 'total', v_total, 'tempo_ms', v_tempo, 'gabarito', v_gab);
end $$;

-- Ranking: mais acertos; empate, menor tempo. Gerente, diretora e admin respondem mas ficam fora.
create or replace function public.summer_quiz_ranking(p_semana int)
returns table(posicao int, nome text, foto text, acertos int, total int, tempo_ms int, eu boolean)
language sql stable security definer set search_path = public as $$
  select (row_number() over (order by r.acertos desc, r.tempo_ms asc, r.enviado_em asc))::int,
         split_part(btrim(p.nome), ' ', 1) ||
           case when position(' ' in btrim(p.nome)) > 0 then ' ' || left(reverse(split_part(reverse(btrim(p.nome)), ' ', 1)), 1) || '.' else '' end,
         coalesce(p.avatar_url, p.avatar_gamificado_url),
         r.acertos, r.total, r.tempo_ms, r.user_id = auth.uid()
    from public.summer_quiz_respostas r
    join public.profiles p on p.user_id = r.user_id
   where auth.uid() is not null and r.semana = p_semana and r.enviado_em is not null
     and not exists (select 1 from public.user_roles ur where ur.user_id = r.user_id and ur.role in ('gestor','admin','diretor'))
   order by 1
   limit 50;
$$;

revoke execute on function public.summer_pode_gerir(), public.rpc_placar_summer(), public.summer_mural_vendas(), public.summer_quiz_estado(),
  public.summer_quiz_liberar(int, text), public.summer_quiz_premio(int, text), public.summer_quiz_encerrar(int),
  public.summer_quiz_abrir(int), public.summer_quiz_enviar(int, jsonb), public.summer_quiz_ranking(int) from public, anon;
grant execute on function public.summer_pode_gerir(), public.rpc_placar_summer(), public.summer_mural_vendas(), public.summer_quiz_estado(),
  public.summer_quiz_liberar(int, text), public.summer_quiz_premio(int, text), public.summer_quiz_encerrar(int),
  public.summer_quiz_abrir(int), public.summer_quiz_enviar(int, jsonb), public.summer_quiz_ranking(int) to authenticated, service_role;
grant execute on function public.rpc_placar_summer() to anon;  -- TV sem login, só totais (igual ao rpc_placar_natal)

-- 5) Conteúdo inicial do quiz (fica só no banco: o gabarito nunca vai para o site)
insert into public.summer_quiz_semanas (semana, tema, inicio, sortear_de, sortear_qtd) values
  (1, 'Campanha e produtos', date '2027-01-04', null, null),
  (2, 'Open', date '2027-01-11', null, null),
  (3, 'Encorp', date '2027-01-18', null, null),
  (4, 'MGF', date '2027-01-25', null, null),
  (5, 'Melnick', date '2027-02-01', null, null),
  (6, 'Multiplan', date '2027-02-08', null, null),
  (7, 'Revisão geral', date '2027-02-15', array[2,3,4,5,6], 10),
  (8, 'Grande final', date '2027-02-22', array[1,2,3,4,5,6], 10);
insert into public.summer_quiz_perguntas (semana_origem, ordem, pergunta, opcoes, correta) values
  (1, 1, 'Quantas visitas realizadas cada corretor precisa por semana?', '["3", "1", "10"]'::jsonb, '3'),
  (1, 2, 'Até quando valem as condições de verão?', '["28/02", "31/01", "31/03"]'::jsonb, '28/02'),
  (1, 3, 'Um cliente quer casa com pátio em Porto Alegre. Por qual tu começa?', '["Casa Tua Porto Alegre", "View 360", "Golden Lake"]'::jsonb, 'Casa Tua Porto Alegre'),
  (1, 4, 'Por que a campanha acontece agora?', '["O mercado desacelera no verão e as construtoras abrem condições especiais", "Porque os preços sobem todo janeiro", "Porque os lançamentos param no verão"]'::jsonb, 'O mercado desacelera no verão e as construtoras abrem condições especiais'),
  (1, 5, 'Chegou um lead novo. Qual é a primeira pergunta?', '["O que mais chamou a tua atenção no imóvel?", "Quer que eu mande a tabela?", "Qual é a tua renda?"]'::jsonb, 'O que mais chamou a tua atenção no imóvel?'),
  (2, 1, 'Em que bairro ficam o Open Bosque e o Open Arvoredo?', '["Passo d''Areia", "Petrópolis", "Cristal"]'::jsonb, 'Passo d''Areia'),
  (2, 2, 'Qual deles tem 2 e 3 dormitórios?', '["Open Arvoredo", "Open Bosque", "Os dois"]'::jsonb, 'Open Arvoredo'),
  (2, 3, 'O que fica ao lado do Open Bosque?', '["O Parque do Arvoredo", "O Parque Marinha", "A orla do Guaíba"]'::jsonb, 'O Parque do Arvoredo'),
  (2, 4, 'Quais plantas o Open Bosque tem na campanha?', '["1 e 2 dormitórios", "3 e 4 dormitórios", "Só studios"]'::jsonb, '1 e 2 dormitórios'),
  (2, 5, 'Cliente paga aluguel e quer o primeiro apê. Qual gancho combina?', '["Sair do aluguel também é plano de verão", "De frente pro rio, com vista eterna", "Casa com clube e mata nativa"]'::jsonb, 'Sair do aluguel também é plano de verão'),
  (3, 1, 'Em que bairro fica o Casa Tua Porto Alegre?', '["Alto Petrópolis", "Teresópolis", "São Geraldo"]'::jsonb, 'Alto Petrópolis'),
  (3, 2, 'Quantos dormitórios têm as casas do Orygem?', '["3 e 4", "1 e 2", "Só 2"]'::jsonb, '3 e 4'),
  (3, 3, 'Quanto de mata preservada tem o Orygem?', '["Mais de 13 mil m²", "Cerca de 500 m²", "Não tem"]'::jsonb, 'Mais de 13 mil m²'),
  (3, 4, 'Quando está prevista a entrega do Orygem?', '["Dezembro de 2027", "Março de 2027", "Dezembro de 2029"]'::jsonb, 'Dezembro de 2027'),
  (3, 5, 'Ao falar do tamanho das casas, qual medida a gente usa?', '["Área total", "Área privativa", "Área do terreno do condomínio"]'::jsonb, 'Área total'),
  (4, 1, 'O que funcionava no prédio histórico do View 360?', '["Um hospital", "Uma fábrica", "Uma escola"]'::jsonb, 'Um hospital'),
  (4, 2, 'Quais plantas o View 360 tem?', '["Studios, 1 e 2 dormitórios", "3 e 4 dormitórios", "Só casas"]'::jsonb, 'Studios, 1 e 2 dormitórios'),
  (4, 3, 'Onde fica o View 360?', '["Av. Ceará, no São Geraldo", "Av. João Wallig, no Passo d''Areia", "Av. Diário de Notícias, no Cristal"]'::jsonb, 'Av. Ceará, no São Geraldo'),
  (4, 4, 'O que tem no rooftop do View 360?', '["Piscina", "Heliponto", "Quadra de futebol"]'::jsonb, 'Piscina'),
  (4, 5, 'Qual pergunta abre bem a conversa sobre o View 360?', '["Tu procura para morar ou para investir?", "Quer receber a planta?", "Já tem o valor da entrada?"]'::jsonb, 'Tu procura para morar ou para investir?'),
  (5, 1, 'Qual produto da Melnick na campanha já está pronto para morar?', '["Grand Park Moinhos", "High Garden Petrópolis", "Os dois"]'::jsonb, 'Grand Park Moinhos'),
  (5, 2, 'Em que cidade fica o Grand Park Moinhos?', '["Canoas", "Porto Alegre", "Gravataí"]'::jsonb, 'Canoas'),
  (5, 3, 'Quantos m² têm as plantas do High Garden Petrópolis?', '["De 87 a 140 m²", "De 23 a 56 m²", "De 197 a 254 m²"]'::jsonb, 'De 87 a 140 m²'),
  (5, 4, 'Quantos dormitórios tem o Grand Park Moinhos na campanha?', '["2, com suíte", "1, sem suíte", "4, com 2 suítes"]'::jsonb, '2, com suíte'),
  (5, 5, 'Qual gancho combina com o Grand Park Moinhos no verão?', '["Essa piscina tu aproveita ainda neste verão", "Entrega só em 2029", "De frente pro rio, com vista eterna"]'::jsonb, 'Essa piscina tu aproveita ainda neste verão'),
  (6, 1, 'Em que bairro fica o Golden Lake?', '["Cristal", "Moinhos de Vento", "Passo d''Areia"]'::jsonb, 'Cristal'),
  (6, 2, 'A partir de quantos m² são as plantas do Golden Lake?', '["127 m²", "56 m²", "87 m²"]'::jsonb, '127 m²'),
  (6, 3, 'O Golden Lake fica de frente para onde?', '["O Guaíba", "O Parque Germânia", "O Parque da Redenção"]'::jsonb, 'O Guaíba'),
  (6, 4, 'Qual torre tem as plantas de 197 a 254 m²?', '["Lake Baikal", "Lake Eyre", "Lake Victoria"]'::jsonb, 'Lake Baikal'),
  (6, 5, 'Qual frase a gente usa para o Golden Lake?', '["De frente pro rio, com vista eterna", "Apartamento na praia", "O mais barato da região"]'::jsonb, 'De frente pro rio, com vista eterna');
