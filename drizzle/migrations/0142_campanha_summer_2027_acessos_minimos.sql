-- Summer 2027: tira permissões que as tabelas novas herdaram por padrão. As regras de acesso não mudam.
revoke all on public.campanha_summer_metas, public.summer_quiz_semanas, public.summer_quiz_perguntas,
  public.summer_quiz_respostas, public.summer_premios_equipe from anon;
revoke insert, update, delete, truncate, references, trigger
  on public.summer_quiz_semanas, public.summer_quiz_perguntas, public.summer_quiz_respostas from authenticated;
revoke delete, truncate, references, trigger
  on public.campanha_summer_metas, public.summer_premios_equipe from authenticated;