-- Campanha Summer 2027: a contagem passa a começar em 01/01/2027 (era 04/01). Decisão do Lucas em 30/12/2026.
-- Só troca date '2027-01-04' por date '2027-01-01' em rpc_placar_summer (2 datas) e summer_mural_vendas (1 data).
-- Corpo, SECURITY DEFINER, search_path e permissões continuam iguais (CREATE OR REPLACE preserva as permissões).

CREATE OR REPLACE FUNCTION public.rpc_placar_summer()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with hoje as (select (now() at time zone 'America/Sao_Paulo')::date as d),
  seg as (select d - ((extract(isodow from d)::int) - 1) as s, d from hoje),
  fim as (select least(d, date '2027-02-28') as f from hoje),
  v as (select vv.negocio_id, vv.gerente_auth_id, vv.equipe, vv.vgv_rateado
          from public.v_fato_venda vv, fim
         where vv.data_assinatura between date '2027-01-01' and fim.f),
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
       and vi.data_visita between date '2027-01-01' and date '2027-02-28'
       and vi.corretor_auth_id is not null
     group by vi.corretor_auth_id
     order by n desc, nome
     limit 3)
  select jsonb_build_object(
    'vgv_campanha', coalesce((select sum(vgv_rateado) from v), 0),
    'vendas', coalesce((select count(distinct negocio_id) from v), 0),
    'equipes', coalesce((select jsonb_agg(jsonb_build_object('gerente_id', gerente_id, 'equipe', equipe, 'vgv', vgv, 'vendas', vendas) order by vgv desc) from eq), '[]'::jsonb),
    'top_semana', coalesce((select jsonb_agg(jsonb_build_object('nome', nome, 'equipe', equipe, 'n', n) order by n desc, nome) from top), '[]'::jsonb));
$function$;

CREATE OR REPLACE FUNCTION public.summer_mural_vendas()
 RETURNS TABLE(negocio_id uuid, data_assinatura date, empreendimento text, assinado_em timestamp with time zone, corretores jsonb, equipe text, gerente_id uuid)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    and n.data_assinatura between date '2027-01-01' and date '2027-02-28'
  order by n.data_assinatura desc, n.fase_changed_at desc nulls last
  limit 300;
$function$;
