# Inativar Gustavo Niz e Wendel Flores e conferir telas com corretores inativos

## Situação conferida hoje
- Gustavo Niz: ativo no cadastro, na equipe do Bruno Schuler, com 55 leads não arquivados em nome dele.
- Wendel Flores: ativo, na equipe do Gabriel Vieira, com 7 leads. Lucas confirmou que também saiu.
- Foco Corretores já esconde quem está inativo; ele aparece porque ainda está ativo.

## Fase 1 — Inativar Gustavo Niz (mesmo caminho usado com o Lucas Johnson)
1. Antes de mexer: listar e mostrar ao Lucas quantos leads ativos, tarefas pendentes, visitas futuras e parcerias ele tem.
2. Passar leads ativos (exceto arquivados/descartados, que ficam como estão) para o gerente Bruno Schuler.
3. Passar tarefas pendentes e visitas futuras para o Bruno.
4. Parcerias: trocar o Gustavo pelo Bruno onde ele é parceiro.
5. Tirar o Gustavo da Roleta do dia e de alocações do Foco Corretores.
6. Inativar e bloquear o acesso do Gustavo; tirar da equipe ativa.
7. Avisar o Bruno no sino com a lista de leads recebidos.
8. Conferir por consulta: zero leads ativos, tarefas e visitas no nome do Gustavo.

Vendas e VGV antigas continuam no nome dele (histórico, equipe da época).

## Fase 1b — Inativar Wendel Flores
Mesmos 8 passos da Fase 1, com tudo passando para o gerente Gabriel Vieira e aviso no sino para ele.

## Fase 2 — Conferência das telas (somente leitura, depois plano próprio se achar falha)
Conferir se quem está inativo some de: Foco Corretores, Roleta (credenciamento e fila), filtros de corretor do Pipeline, atribuir lead/Fila CEO, Equipes, painéis CEO/gerente/diretora, placar da TV, rankings, Oferta Ativa/Arena, Agenda de Visitas, Tarefas e Relatórios (histórico pode mostrar, seleção não).
Resultado: lista de telas que ainda mostram inativos. Qualquer correção de tela segue desenho + plano aprovado.

## Detalhes técnicos
- Transferência por UPDATE em pipeline_leads.corretor_id, pipeline_tarefas, visitas, parcerias (trigger encerra parcerias na troca de corretor — substituir antes, como no caso Lucas Johnson).
- profiles.ativo=false, team_members status inativo, remoção de roleta_fila/credenciamento do dia e alocações de foco.
- Sem migration (só dados). Nenhum lead de teste necessário.
