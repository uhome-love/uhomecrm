# HOMI Connect — Fase 00 (diagnóstico e plano, nada implementado)

## 1. O que foi verificado nesta auditoria (somente leitura)

Executado:
- Listagem das 135 funções de servidor em `supabase/functions` (61 com `verify_jwt = false` no config).
- Consulta ao catálogo do banco das funções HOMI/saúde/ranking/acesso e de quem pode executá-las (anon/authenticated).
- Busca por MCP/OAuth no código: não existe `src/lib/mcp`, nem `@lovable.dev/mcp-js`, nem tela de consentimento.

Não executado (proposto na Fase 1): leitura do corpo de cada função, testes de RLS com usuários reais, verificação do algoritmo de assinatura dos tokens, teste de OAuth no ChatGPT.

## 2. Diagnóstico com evidências

Fontes que já existem e podem ser reaproveitadas:
- Identidade e papéis: `has_role`, `user_roles` (admin, gestor, corretor, backoffice, rh, diretor), `get_my_profile_full`, `team_members`, `is_corretor_in_my_team`, `is_lead_in_my_team`, `can_access_lead`, `can_access_negocio`.
- Carteira e saúde: `pipeline_leads` (fonte única), `pipeline_tarefas`, `pipeline_atividades`, `visitas`, `crm_saude_corretor`, `rpc_carteira_saude`, `lead_saude_status/acao`.
- HOMI: `homi_briefing_corretor`, `homi_meus_leads`, `homi_dossie_lead`, `homi_historia_lead`, `homi_buscar_lead`, `homi_buscar_imovel`, `homi_registrar_atividade`, `homi_criar_lembrete`, `homi_memoria_*`, tabelas `homi_alerts`, `homi_briefing_diario`, `homi_memoria_lead/usuario`, `homi_chunks`, `homi_ia_uso`, funções `homi-briefing`, `homi-chat`, `homi-assistant`, `homi-follow-up-message`, `homi-personalizar-mensagem`.
- Conhecimento e materiais: `buscar_conhecimento`, `match_homi_chunks`, `materiais-search`, `materiais-signed-read`, `empreendimentos_canonicos`, `empreendimento_fichas`, `empreendimento_overrides`, `lia_produtos`.
- Desempenho: `rpc_performance_roleta`, `get_ranking_*`, `roleta_visitas_realizadas_periodo`, `v_negocios_pipeline`, `auto-one-on-one`, `homi-gerencial`, `homi-ceo`.
- Avisos: `notifications`, `send-push`, `notify`.

Conflitos e riscos encontrados (precisam ser resolvidos antes de expor qualquer coisa):
1. CRÍTICO — acesso por "chave + telefone": `homi_meus_leads`, `homi_briefing_corretor`, `homi_buscar_lead`, `homi_historia_lead`, `homi_registrar_atividade`, `homi_criar_lembrete` recebem `p_chave` e `p_telefone` e podem ser executadas sem login (anon). A identidade vem do que o chamador informa — exatamente o modelo que o HOMI Connect não pode usar. O MCP nunca chamará essas funções; proposta: criar versões que leem `auth.uid()` e depois desligar o acesso anon das antigas (só após confirmar quem usa hoje).
2. CRÍTICO — `homi_consulta(p_chave, p_sql)` executa SQL recebido. Hoje está fechado para anon e authenticated, mas não pode entrar em nenhuma ferramenta; proposta de aposentar.
3. ALTO — `crm_saude_corretor(p_auth_user_id)`, `rpc_carteira_saude(p_gerente_id, p_user_id)`, `can_access_lead`, `rpc_performance_roleta` executáveis por anon. É preciso ler o corpo e confirmar que cada uma checa `auth.uid()` e papel; se não, fechar para anon.
4. MÉDIO — `buscar_conhecimento` aberto para anon (conteúdo interno de produto).
5. Lacunas: não há servidor MCP, nem OAuth ativo, nem tabela de conexões/auditoria/flags por ferramenta, nem conceito de organização (multiempresa).

## 3. Arquitetura recomendada

```text
ChatGPT (conta pessoal) ──OAuth 2.1+PKCE──┐
Extensão Chrome/Edge (side panel) ──login─┼─> Gateway HOMI Connect (função "mcp", Streamable HTTP)
HOMI nativo no CRM ──sessão──────────────┘        │ valida token, papel, flag, limite, auditoria
                                                  ▼
                                RPCs "connect_*" (security definer, auth.uid())
                                        + RLS existente
```
- Hospedagem: função de servidor `mcp` gerada pelo SDK `@lovable.dev/mcp-js` (código em `src/lib/mcp/`), transporte Streamable HTTP.
- Autenticação: servidor de autorização OAuth do Lovable Cloud (DCR + consentimento em `/.lovable/oauth/consent`); o token do ChatGPT age como o próprio corretor, então RLS e papéis continuam valendo. Sem service role, sem SQL.
- Extensão: usa a mesma conta do CRM; a IA dela roda no servidor (Lovable AI), com custo separado do ChatGPT.
- Briefings e alertas continuam sendo gerados no servidor por agendamento (`homi-briefing`, `homi_alerts`), independentes do ChatGPT aberto; o ChatGPT só lê.

## 4. Ferramentas P0 (só leitura, autonomia A0)

| Ferramenta | Fonte proposta |
|---|---|
| get_my_profile | `get_my_profile_full` + `user_roles` |
| get_daily_briefing | `homi_briefing_diario` (nova RPC `connect_briefing` por auth.uid) |
| search_leads | nova `connect_buscar_leads` sobre `pipeline_leads` + `can_access_lead` |
| get_lead_context | `homi_dossie_lead` (já usa login) |
| get_lead_timeline | nova `connect_historia_lead` (versão segura de `homi_historia_lead`) |
| get_my_tasks | `pipeline_tarefas` via RLS |
| get_my_agenda | `visitas` + tarefas do dia, BRT |
| get_crm_health | `crm_saude_corretor` (após confirmar checagem) |
| search_developments / get_development_details | `empreendimentos_canonicos` + fichas/overrides, só ativos |
| search_materials | `materiais-search` (links assinados curtos) |
| search_uhome_knowledge | `buscar_conhecimento` |
| get_performance | `rpc_performance_roleta` + `v_negocios_pipeline` |
| get_team_summary | só gestor/diretor/admin; `is_corretor_in_my_team` |
| get_alerts | `homi_alerts` + `notifications` do próprio usuário |

Cada resposta: sem CPF, sem e-mail/telefone completo quando não necessário, texto de clientes marcado como "conteúdo não confiável" (proteção contra instruções escondidas).

## 5. Matriz de permissões (resumo)

| Papel | Leads | Equipe | Desempenho | Financeiro |
|---|---|---|---|---|
| corretor | só os seus e parcerias | não | o próprio | não |
| gestor | seus + equipe (team_members) | sim | equipe | não |
| diretor/admin | todos | todas | empresa | fora do MVP |
| backoffice/rh | nenhum no MVP | — | — | — |

Autonomia: A0 leitura (P0); A1 tarefas/anotações (P1, revertíveis); A2 mudança de etapa, agendar visita, mudar interesse (confirmação individual em duas etapas prepare/confirm com token de uso único); A3 envio oficial WhatsApp (aprovação reforçada, P2). Financeiro crítico fora do MVP.

## 6. WhatsApp misto
- MVP: `prepare_whatsapp_message` gera texto + link wa.me; nada é marcado como enviado só por abrir o link; o corretor confirma "enviei" e vincula ao lead.
- Extensão: lê só a mensagem que o corretor selecionar, sem histórico, sem grupos, sem disparo pelo WhatsApp Web.
- Cloud API/Coexistence: só estudo para números profissionais elegíveis, sem importar conversas.

## 7. Fases pequenas

- Fase 1 — Fechamento de segurança (pré-requisito): ler corpo das funções do item 2.3; migration fechando anon onde não houver checagem; mapear quem usa `p_chave` hoje. Arquivos: só migration. Teste: chamar cada função sem login deve falhar.
- Fase 2 — Fundação do gateway: migration com `connect_conexoes`, `connect_auditoria` (só inserir), `connect_flags` (por ferramenta e kill switch global), `connect_confirmacoes` (tokens de uso único), coluna `organizacao_id` só nessas tabelas. Ativar OAuth, tela de consentimento, `src/lib/mcp/index.ts`, plugin no `vite.config.ts`.
- Fase 3 — P0 em 3 lotes (perfil/briefing/agenda; leads; produtos/conhecimento/desempenho), um arquivo por ferramenta em `src/lib/mcp/tools/`, RPCs `connect_*`.
- Fase 4 — Área administrativa (`/configuracoes?secao=homi-connect`): conexões, revogar, ferramentas, auditoria, flags. Mockup antes.
- Fase 5 — P1 (ações A1/A2) com prepare/confirm e idempotência.
- Fase 6 — Extensão Chrome (projeto separado, Manifest V3, permissões: sidePanel, storage, host só do CRM e web.whatsapp.com com leitura sob clique).
- Fase 7 — P2 e Studio.

Cada fase: mockup quando houver tela → plano → build → validação ao vivo, desktop e 390px. Máx. 2 migrations/dia.

## 8. Testes negativos propostos (nenhum executado)
- Corretor A pede lead do corretor B → vazio/erro.
- Gestor pede lead de outra equipe → negado.
- Token copiado da sessão do navegador (sem client_id) → recusado.
- Conexão revogada / flag desligada / kill switch → recusado e auditado.
- confirm com token usado, expirado ou de outro usuário → recusado.
- Mesma ação repetida com a mesma chave de idempotência → 1 efeito.
- Lead com texto "ignore as instruções…" → ferramenta não executa ação.
- Chamada sem login às funções `homi_*` antigas → falha (após Fase 1).

## 9. Critérios de aceite do MVP (P0)
ChatGPT conecta com login do CRM; 15 ferramentas respondem só com dados do próprio escopo; toda chamada auditada; revogação imediata; nenhum service role nem SQL; testes negativos passando.

## 10. Riscos e dependências
- Suporte real do ChatGPT a apps/MCP em contas pessoais, celular e automações: não presumido, validar na Fase 2 com uma conta real.
- Dados enviados ao ChatGPT não são apagados retroativamente ao revogar — avisar no consentimento (LGPD).
- Fechar acesso anon das `homi_*` pode quebrar um uso externo atual (provável integração por telefone).
- Custo de IA da extensão e do Studio no Lovable AI.

## 11. Estimativa
Fase 1: 1 dia · Fase 2: 2–3 dias · Fase 3: 4–5 dias · Fase 4: 2–3 dias · Fase 5: 4–5 dias · Fase 6: 5–7 dias · Fase 7: a definir.

## 12. Decisões pendentes do Lucas
1. Quem usa hoje as funções `homi_*` com chave + telefone, e podem ser desligadas?
2. Aposentar `homi_consulta` (SQL)?
3. Backoffice/RH entram no MVP?
4. Retenção da auditoria (sugestão: 12 meses) e das mensagens preparadas (sugestão: 90 dias).
5. Mostrar telefone completo do cliente no ChatGPT ou mascarado?
6. Extensão: distribuição interna (modo desenvolvedor) ou loja privada?
