# Roleta em home office no recesso (19/12/2026 a 03/01/2027)

Nada foi alterado. Tudo abaixo foi conferido no banco e no código hoje.

## Como funciona

- Fora do período, tudo igual a hoje (mesmas funções, mesmos textos).
- Dentro do período, em todas as janelas e todos os dias (inclusive sábado, domingo, 25/12 e 01/01): só vale o CRM mínimo (roleta_crm_apto, hoje 80%).
- Não mudam: horários de credenciamento, alocação, distribuição, prazo de 10 minutos, Fila do CEO, leads.

## A. Lista fechada do que muda

Obrigatório (banco, uma migration):
1. Novas chaves em roleta_config: home_office_inicio = 2026-12-19, home_office_fim = 2027-01-03. Nenhuma chave atual é tocada.
2. Nova função public.roleta_home_office_ativo(p_data date default hoje em Brasília): true só se as duas datas existem, são válidas, início <= fim e a data está dentro. Qualquer erro devolve false.
3. roleta_apto_janela: logo após a checagem de CRM, se home office ativo, devolve true (pula domingo, noturna e semana anterior).
4. roleta_motivo_bloqueio: mesmo desvio, devolve "Elegível" depois do bloco de CRM. Assim o texto do bloqueio nunca fala de visita no período.
5. corretor_pode_entrar_roleta_noturna: no período, não exige roleta_tem_visita_hoje.
6. elegivel_roleta_domingo: no período, elegivel = roleta_crm_apto (sem visitas nem presenças).
7. get_elegibilidade_roleta: no período, pode_domingo e pode_roleta_noturna passam a seguir a mesma regra do servidor (sem visitas e presenças), e devolve um campo novo home_office = true. Os outros campos continuam.

Obrigatório (tela):
8. src/components/roleta/corretor/RoletaCorretorView.tsx: a trava de domingo/feriado (linhas 359, 365, 633) já lê pode_domingo, então passa a liberar sozinha. Só entra o aviso do item G.
9. supabase/functions/roleta-lembrete-credenciamento/index.ts (linha 81): no período, texto "Recesso em home office: o credenciamento da roleta X fecha às Y." Fora do período, texto atual.

Não será tocado: distribuir_lead_atomico, credenciar_na_roleta (só usa as funções acima), horários de janela (roleta_janela_cred_aberta), crm_saude_corretor e roleta_crm_apto, Fila CEO obrigatória, roleta_visitas_realizadas_periodo, alocação, leads, chaves atuais de roleta_config, useElegibilidadeDomingo.ts (só exibe o resultado de elegivel_roleta_domingo, que já muda no servidor).

Observação: RoletaStatusBar.tsx não existe com esse nome. A lista de feriados da tela vem de getBrtDateInfo; ela só decide se o dia é especial, e quem libera é pode_domingo, então não precisa mudar.

## B. O que mais poderia barrar alguém com 80%

- auto_remove_from_roleta_on_offline (gatilho em corretor_disponibilidade): tira da fila quando o status vira offline, fora_empresa ou em_pausa. Conferi: nenhuma função do banco, edge ou tela grava fora_empresa hoje. Quem grava offline/em_pausa é o próprio corretor no seletor de disponibilidade, e o roleta-shift-cleanup no fim do turno. Em home office isso só acontece se o corretor se marcar ausente ou o turno acabar, igual hoje. Não precisa mudar.
- Noturna com noturna_exige_manha_tarde: hoje está false, então presença manhã/tarde não barra. Mesmo assim o desvio do item 4 vem antes desse bloco.
- registrar_faltas_sabado e roleta_fechar_dia gravam faltas, mas não bloqueiam ninguém no período (presença não é exigida).
- Aprovação manual (item D): é o único ponto que ainda depende de alguém. Não barra, mas atrasa.

## C. Teto de 100 descartes (Lucas escolhe)

- Opção 1, manter: continua bloqueando antes do CRM, como hoje. Nada muda.
- Opção 2, dispensar no período: em corretor_pode_entrar_roleta, get_elegibilidade_roleta e roleta_motivo_bloqueio, o bloqueio de descartes só vale se o home office não estiver ativo. O contador continua contando, e em 04/01 volta a valer (janeiro zera no dia 1, então só afeta 19 a 31/12).

## D. Aprovação automática (opcional, chave própria)

- Nova chave roleta_config.home_office_auto_aprovar = true/false.
- Em credenciar_por_alocacao, se home office ativo e a chave for true: grava status aprovado (aprovado_em = agora, aprovado_por = nulo, observação "aprovação automática home office"), insere na roleta_fila pelo mesmo upsert_roleta_fila que a aprovação manual usa (um por segmento), marca na_roleta = true e a presença sai pelo gatilho atual registrar_presenca_auto_credenciamento. Mensagem: "Credenciamento aprovado! Você está na roleta."
- Chave false ou fora do período: continua pendente, como hoje.

## E. Volta em 04/01/2027

Confirmado: em 04/01 (segunda) a regra olha 28/12 a 03/01, semana de recesso. Quem não fez 2 visitas fica bloqueado até completar 2 na semana atual.
Opcional: chave home_office_retomada_fim = 2027-01-10. De 04/01 a 10/01, roleta_apto_janela e roleta_motivo_bloqueio ignoram só a exigência da semana anterior; domingo 10/01 e noturna seguem a regra normal.

## F. Fechamento semanal

Semanas afetadas: 15/12 a 21/12, 22/12 a 28/12, 29/12 a 04/01 (fechadas em 22/12, 29/12 e 05/01).
Opcional: em roleta_fechar_semana, se qualquer dia da semana estiver no período, não grava a linha e não notifica corretor nem gerente. O cron continua igual. Alternativa mais leve: grava como registro, mas sem "retomada" e sem 1:1 obrigatório e sem aviso.

## G. Aviso na tela

Em RoletaCorretorView.tsx, quando get_elegibilidade_roleta devolver home_office = true, mostrar o Alert existente (src/components/ui/alert.tsx) com tokens atuais: "Recesso em home office até 03/01: para entrar, basta o CRM em 80%." Validar no computador e no celular 390px.

## H. Migration e testes

- Uma migration aditiva com: 2 chaves de datas (mais as opcionais escolhidas), roleta_home_office_ativo e o CREATE OR REPLACE das funções dos itens 3 a 7 (e C, D, E, F conforme escolha). Sem DROP, sem mudar colunas.
- SQL de volta pronto no plano da execução: o CREATE OR REPLACE com o corpo atual de cada função (já guardado nesta leitura), DROP da função nova e DELETE só das chaves novas. Desligar rápido sem migration: apagar home_office_fim (a função devolve false).
- Para testar por data, as funções internas aceitam a data via roleta_home_office_ativo(p_data); a simulação roda dentro de BEGIN ... ROLLBACK, chamando versões de teste com data fixa para 18/12, 19/12, 20/12, 25/12, 03/01 e 04/01.
- Dois corretores reais só em leitura: um com CRM 80% ou mais e zero visitas, outro abaixo de 80%. Comparar roleta_apto_janela, roleta_motivo_bloqueio e get_elegibilidade_roleta antes e depois. Esperado: o primeiro bloqueado em 18/12 e 04/01 (se E não for escolhido) e liberado nos outros dias; o segundo bloqueado em todos com o texto de CRM.
- Nada de credenciar, aprovar ou mexer em fila ou lead de verdade.

## Perguntas ao Lucas

1. Descartes: manter (opção 1) ou dispensar (opção 2)?
2. Aprovação automática no período: sim ou não?
3. Dispensar semana anterior de 04/01 a 10/01: sim ou não?
4. Fechamento semanal: não gravar, ou gravar sem retomada e sem aviso?

Lembrete: migration conta no limite de 2 por dia, entre 08h e 19h.
