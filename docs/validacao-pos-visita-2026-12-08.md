# Validação do pós-visita — 08/12/2026

## Implementado
- Registro único de visita, próximo passo, etapa, tarefa e histórico por transação autorizada.
- Proposta e Documentação reutilizam o formulário e a transação oficial de jornada; dados são preparados antes do registro da visita.
- Nova visita cria agendamento separado; reagendamento preserva o caminho anterior.
- Descarte temporário ou definitivo exige motivo; busca exige perfil e aceita Pós-Visita, Atendimento ou Aquecimento.
- Situação atual, filtros e aviso após 3 dias; foto original da visita preservada para o termômetro.
- Aba Qualidade das visitas nos painéis existentes: período, equipe, corretor e produto; visitas antigas sem situação não recebem classificação inventada.

## Conferência ao vivo
Conta temporária com papel corretor, acesso admin temporário somente para conferir painel. Quinze clientes marcados `is_teste`; nenhum telefone, campanha ou identificação Meta real. Dois negócios de teste não assinados.

| Cenário | Resultado |
|---|---|
| Vai pensar → retorno | Pós-Visita, tarefa na data e histórico confirmados |
| Quer avançar → proposta | Proposta, negócio oficial, unidade e valor confirmados |
| Quer avançar → documentação | Documentação e negócio oficial confirmados |
| Quer avançar → retorno | Pós-Visita e tarefa |
| Vai pensar → material | Pós-Visita e tarefa |
| Vai pensar → nova visita | Visita original realizada e novo agendamento separado |
| Outras opções → Atendimento | Etapa, etiqueta, perfil e tarefa |
| Outras opções → Aquecimento | Etapa, perfil e tarefa |
| Outras opções → Pós-Visita | Bloqueio liberado após salvar; tarefa com perfil |
| Sem interesse → follow-up | Pós-Visita e tarefa |
| Sem interesse → Atendimento | Atendimento e tarefa |
| Sem interesse → descarte | Descarte temporário com motivo |
| Sem interesse → definitivo | Arquivado com motivo |
| Não compareceu | No Show, Aquecimento e retorno |
| Reagendar | Nova data e horário gravados |

Computador 1280px e celular 390px: diálogos sem rolagem horizontal, salvar acessível; confirmação de dados de negócio sem listas atrás do bloqueio. Data brasileira conferida como 09/12/2026.

Tarefas lidas em Próximas; ficha e timeline lidas depois do salvamento. Painel de qualidade abriu em computador e celular sem erros JavaScript.

## Testes de proteção
- Proposta inválida rejeitada: visita permaneceu exatamente como antes (rollback).
- Feedback incompleto e acesso inválido rejeitados.
- Reenvio do mesmo registro não criou segunda tarefa.
- Termômetro excluiu todos os clientes de teste e recusou consulta de outra carteira.
- 22 testes automáticos aprovados: diálogo, transação, quatro situações, filtros, prazo de 3 dias, datas brasileiras e regras da jornada.
- Compilação automática sem erros e diff sem erros de espaços.

## Limites da validação
- O painel foi conferido com dados reais somente em leitura; os resultados antigos aparecem sem situação registrada.
- A contagem positiva de conversão não foi exercitada com clientes reais: somente destinos oficiais nos clientes de teste; testes são excluídos do termômetro.
- Não foi registrada venda fictícia nem alterada a regra de visitas da Roleta.
- Não foi publicado o aplicativo nesta validação.

## Limpeza
Visitas, negócios, clientes e tarefas criados nesta rodada removidos por IDs retornados na criação. Acesso admin temporário removido; a conta de teste é temporária.