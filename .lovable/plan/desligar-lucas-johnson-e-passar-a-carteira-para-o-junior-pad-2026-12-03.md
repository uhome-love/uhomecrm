# Desligar Lucas Johnson e passar a carteira para o Junior Padilha

## Situação atual (conferida agora)
- Lucas Johnson já está inativo no CRM, fora da equipe do Junior e com o acesso bloqueado (feito hoje às 16:34). Isso não precisa ser refeito.
- O que ainda está no nome dele: 40 leads ativos (30 Atendimento, 9 Aquecimento, 1 Sem Contato), 1 lead em Descarte, 34 tarefas pendentes e parcerias em aberto. Nenhum negócio e nenhuma visita marcada.

## O que será feito (mesmo processo usado com Anderson e William)
1. Os 40 leads ativos passam para o Junior Padilha, na mesma etapa, com o selo "herdado de Lucas Johnson" para ele decidir lead a lead se fica, repassa ou descarta.
2. As 34 tarefas pendentes desses leads passam para o Junior, mantendo datas e descrições.
3. O lead em Descarte continua em descarte, só muda o responsável para o Junior (não reabre).
4. Parcerias do Lucas: o Junior assume o lugar dele em cada parceria, sem desfazer a parceria com o outro corretor.
5. Histórico, anotações, atividades e visitas antigas ficam intactos, com o nome do Lucas onde foram feitos. Cada lead ganha uma anotação "Transferido de Lucas Johnson (desligado) para Junior Padilha".
6. O Junior recebe uma única notificação resumo ("41 leads herdados de Lucas Johnson") — os clientes não recebem nada e a Roleta não é acionada.

## Validação
- Contagem depois: zero leads/tarefas pendentes no nome do Lucas; 41 leads com o Junior e selo de herdado; conferir a carteira do Junior na tela, no computador e no celular.

## Detalhes técnicos
- Mudança só de dados (sem migration): UPDATE em pipeline_leads (corretor_id, corretor_anterior_id, herdado_de_corretor_id, herdado_em), pipeline_tarefas (responsavel_id, status pendente), pipeline_parcerias ativas, INSERT em pipeline_anotacoes e uma notificação. Conferir antes os ids (auth vs profiles) usados por cada tabela, como foi no Anderson/William.
