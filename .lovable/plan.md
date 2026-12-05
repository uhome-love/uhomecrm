# HOMI Connect — documento consolidado (rodadas 1, 2 e 3)

Somente planejamento. Nenhuma construção, publicação, infraestrutura, permissão ou configuração foi alterada. Rodada 3 acrescenta as seções 11 a 22; seções 1 a 10 são da rodada 2 e continuam válidas, exceto onde a seção 11 substitui o isolamento por allowlist.

Nada foi construído. Esta rodada não altera código, banco, permissões, configurações nem publicação. O plano anterior NÃO está aprovado para construção.

## 1. Verificações executadas (somente leitura)
- Leitura do corpo, das permissões e do `search_path` das funções: `homi_meus_leads`, `homi_id_corretor`, `homi_consulta`, `homi_consulta_chave_ok`, `crm_saude_corretor`, `rpc_carteira_saude`, `can_access_lead`, `rpc_performance_roleta`, `buscar_conhecimento`, `get_my_profile_full`.
- Consulta de quem pode executar cada função (anon/authenticated) no catálogo do banco.
- Busca de quem usa essas funções em `src/` e `supabase/functions/`.
- Busca da chave fixa nos arquivos do repositório (não está em nenhum arquivo; só no corpo da função no banco).
- Consulta à documentação da Lovable sobre MCP + OAuth.
- Não foi possível: ler os agendamentos internos (o banco bloqueia essa leitura para o agente), decodificar um token real (sem sessão do fundador), executar qualquer função de escrita (proibido nesta rodada).

Nenhum dado pessoal foi lido; a chave fixa encontrada NÃO é reproduzida aqui.

## 2. Achados

| # | Achado | Evidência | Severidade | Confiança |
|---|---|---|---|---|
| A1 | Funções HOMI por "chave + telefone" usam uma chave fixa escrita no corpo da função e identificam o corretor pelos últimos 8 dígitos do telefone informado pelo chamador | `homi_meus_leads`: `IF p_chave IS DISTINCT FROM '<chave fixa>'` e `v_uid := homi_id_corretor(p_telefone)`; `homi_id_corretor` compara `right(...,8)` em `profiles.telefone` | Crítica | Alta |
| A2 | Essas funções podem ser chamadas sem login (anon), com a chave pública do app | catálogo: `homi_meus_leads`, `homi_briefing_corretor`, `homi_buscar_lead`, `homi_historia_lead`, `homi_registrar_atividade`, `homi_criar_lembrete` → anon_exec = true | Crítica | Alta |
| A3 | Quem tiver a chave fixa lê carteira de qualquer corretor (nome e telefone de clientes) e grava atividades/lembretes em nome dele, sabendo só o telefone do corretor | consequência de A1+A2; `homi_meus_leads` devolve `l.nome, l.telefone` | Crítica | Alta (leitura do corpo de 1 função; as outras 5 seguem a mesma assinatura — confirmar corpo na Fase 1) |
| A4 | Nenhum consumidor dessas 6 funções no app nem nas funções do servidor | `rg` em `src/` e `supabase/functions/`: zero ocorrências | — | Alta. Consumidor externo DESCONHECIDO (provável GPT personalizado, Make ou automação de WhatsApp) |
| A5 | `homi_consulta(p_chave, p_sql)` executa SQL recebido, com filtro por expressão regular e lista de views de `homi_ro` | corpo: `IF v_sql !~* '^(select|with)\s'`, bloqueio por palavras, checagem `has_table_privilege('homi_ro', ...)`; chave validada por hash em `homi_consulta_segredo` | Alta (filtro por regex é contornável em teoria) | Média. Hoje fechada para anon e authenticated (só servidor) — risco contido |
| A6 | `crm_saude_corretor(p_auth_user_id)` não verifica quem chama e é executável por anon | corpo filtra só por `p_auth_user_id`; sem `auth.uid()` | Média (expõe só contagens da carteira de qualquer id) | Alta |
| A7 | `buscar_conhecimento` executável por anon, devolve conteúdo da base interna do HOMI | `SECURITY DEFINER`, sem checagem de usuário; anon_exec = true | Média (exige vetor de busca, mas é viável) | Alta |
| A8 | `rpc_carteira_saude`, `rpc_performance_roleta`, `can_access_lead`, `get_my_profile_full` estão corretas: leem `auth.uid()`, retornam vazio sem login, escopo por papel/equipe/parceria | corpos lidos | Baixa (anon_exec true é inofensivo, retorna vazio) | Alta |
| A9 | Todas as funções lidas têm `SET search_path = public` | `proconfig` | OK | Alta |
| A10 | Um único ambiente de banco atende preview e produção | dados do projeto | Alta para o requisito de isolamento | Alta |
| A11 | A Lovable suporta MCP com OAuth agindo como o usuário logado, neste tipo de projeto (Vite + backend Lovable Cloud), mas o link MCP só existe após publicar o app e exige app publicado | documentação oficial "Agent integrations" | — | Alta (documental; não testado) |
| A12 | Algoritmo de assinatura dos tokens não verificado; se ainda for HS256, o OAuth do MCP falha até a rotação de chaves | sem token disponível | Média | Baixa |
| A13 | 61 funções com `verify_jwt = false` | `supabase/config.toml` | A amostrar | — (amostragem proposta na Fase 1) |

## 3. Correções propostas (não executadas), compatíveis e com rollback

Ordem: mapear consumidor → criar substituto → migrar consumidor → só então fechar.

1. A1–A4: perguntar ao Lucas quem usa a chave (decisão D1). Depois, migration que (a) troca a chave fixa por hash em `homi_consulta_segredo` com rotação, e (b) revoga anon dessas 6 funções, mantendo só servidor. Rollback: migration inversa que restaura o grant anterior (guardada pronta). Alternativa se ninguém usa: aposentar as 6.
2. A5: manter fechada; proposta de aposentar quando o HOMI Connect tiver ferramentas tipadas. Rollback: nenhum efeito para usuários.
3. A6: adicionar no início `IF p_auth_user_id <> auth.uid() AND NOT (admin/diretor OR gestor da equipe) THEN RETURN vazio` — preserva `rpc_performance_roleta`, que a chama dentro do servidor. Rollback: versão anterior.
4. A7: revogar anon; `homi-brain.ts` usa cliente do servidor (confirmar na Fase 1). Rollback: regrant.
5. A12: rotação de chaves só com autorização separada (afeta login de todos por até 1 hora de renovação).

Nenhum grant será revogado antes do mapeamento de consumidores (D1).

## 4. Isolamento — limite real e como contornar
- Não existe ambiente separado de banco (A10) e o link MCP depende de publicar (A11). Portanto "isolado" será feito por controle no servidor, não por infraestrutura:
  - lista permitida no servidor com o id do fundador (tabela `connect_allowlist`, só admin edita, nada no navegador);
  - flags desligadas por padrão (`connect_flags`: global, por ferramenta) e kill switch global que recusa tudo;
  - qualquer usuário fora da lista recebe recusa e é auditado;
  - nenhum menu, botão ou aviso aparece no CRM;
  - credenciais separadas: cliente OAuth próprio do ChatGPT; nenhuma reutilização da chave fixa do A1.
- Ativar o servidor OAuth muda a configuração de login do único ambiente (abre registro dinâmico de clientes). Isso é uma autorização à parte (Etapa 4).
- Alternativa se D2 recusar publicar: spike com MCP rodando só localmente (`supabase functions serve mcp`) e cliente de teste MCP, sem ChatGPT.

## 5. MVP mínimo do fundador (somente leitura)
- Fase S (sintética): 4 ferramentas com dados fictícios fixos no código, sem banco: `get_my_profile`, `get_daily_briefing`, `search_leads`, `get_lead_context`.
- Fase R (real, só após autorização): as mesmas 4 lendo `get_my_profile_full`, `homi_briefing_diario` (nova RPC por `auth.uid()`), `pipeline_leads` + `can_access_lead`, `homi_dossie_lead`. Telefone mascarado por padrão.
- Auditoria: `connect_auditoria` só inserção (usuário, ferramenta, horário, resultado, sem conteúdo de cliente), retenção a definir (D5).

## 6. Etapas de aprovação (cada uma exige "aprovado" explícito do Lucas)
1. Aprovação da auditoria (este documento).
2. Autorização de construção isolada: correções do item 3 + tabelas de controle + MCP com dados sintéticos, flags desligadas.
3. Testes técnicos pelo agente (sem nenhum usuário humano, sem ChatGPT): testes negativos abaixo.
4. Autorização de conexão exclusiva do fundador: publicar, ativar OAuth, colocar só o Lucas na lista permitida.
5. Homologação pessoal do Lucas no ChatGPT (sintético → real, real só com nova autorização).
6. Aprovação explícita de piloto/publicação para outros usuários — fora deste ciclo.

Testes técnicos (etapa 3) não liberam acesso a ninguém.

## 7. Testes propostos (nenhum executado)
- Sem token → 401. Token de sessão do navegador sem `client_id` → recusado.
- Usuário autenticado fora da lista permitida → recusado + auditado.
- Flag global desligada / kill switch → recusa total.
- Fundador pede lead fora do escopo → vazio (não erro com dados).
- Corretor A x B, gestor de outra equipe, parceria encerrada → sem acesso (via `can_access_lead`).
- Funções do A1 sem login → falham (após correção).
- `crm_saude_corretor` com id alheio → vazio (após correção).
- Texto de lead com instruções escondidas → retornado como dado, nenhuma ação.

## 8. Critérios de aceite da homologação
Só o Lucas consegue conectar; todas as chamadas auditadas; kill switch recusa em menos de 1 minuto; nenhum service role nem SQL no MCP; todos os testes negativos passando; nenhum corretor/gerente vê ou percebe nada no CRM.

## 9. Lacunas
Consumidor externo das funções do A1; agendamentos internos não legíveis; algoritmo do token; amostragem das 61 funções sem verificação de JWT; suporte do ChatGPT em conta pessoal e celular (não presumido).

## 10. Decisões pendentes
- D1: quem usa a chave fixa do HOMI (GPT, Make, WhatsApp)? Pode ser trocada/desligada?
- D2: aceita publicar o app para obter o link MCP, mantendo acesso só por lista permitida?
- D3: aposentar `homi_consulta`?
- D4: autoriza corrigir A6/A7 antes do HOMI Connect, como segurança independente?
- D5: retenção da auditoria (sugestão 12 meses).
- D6: autoriza rotação de chaves de login se o token ainda for HS256?

Mantidas as decisões do PRD v1.1: contas pessoais ChatGPT, WhatsApp misto seletivo, automação ampla com controles, extensão e multiempresa futuras.


---
# RODADA 3

## 11. Recomendação de arquitetura: sandbox REAL separado
A allowlist no banco compartilhado (seção 4) deixa de ser o isolamento principal: o CRM tem um único banco para preview e produção, então "preview" NÃO é isolado.

| Opção | Isolamento | OAuth/MCP pronto | Esforço | Risco à produção |
|---|---|---|---|---|
| A. Projeto Lovable novo "HOMI Connect Sandbox", backend próprio, só dados sintéticos | Total (outro banco, outro login, outro endereço) | Sim, pela integração de agentes da Lovable (documentado) | Médio | Nenhum |
| B. Gateway MCP externo local/staging apontando para o CRM | Parcial: dados continuam no banco de produção | Montagem manual de OAuth | Alto | Médio |
| C. Allowlist dentro do CRM | Lógico apenas | Sim | Baixo | Alto (ativa OAuth e publica o CRM real) |

Recomendação: Opção A. O gateway, as ferramentas e os controles nascem no sandbox com dados fictícios, com a mesma estrutura das tabelas canônicas (cópia de esquema, nunca de dados). O CRM só é tocado numa etapa futura, com autorização própria. Hipótese a provar: que o código das ferramentas migre do sandbox para o CRM sem reescrita (spike S4).

## 12. Evidências adicionais da rodada 3 (executadas, só leitura)
- RLS das tabelas canônicas: `pipeline_leads` — corretor vê `corretor_id = auth.uid()`, gestor vê equipe via `is_lead_in_my_team`, parceiro via `is_my_partner_lead`, admin/diretor tudo. `homi_alerts` e `homi_briefing_diario` e `notifications`: só do próprio usuário. Escopo coerente com `can_access_lead` — base adequada para as ferramentas.
- Achado A14 (Média, Confiança baixa): em `pipeline_atividades`, a política de INSERT "Corretores can insert own atividades" está para o papel `public`; a condição de gravação não foi lida nesta rodada. Spike S5: ler `with_check`.
- Achado A15 (Baixa): políticas "Diretores can view all…" usam papel `public`; inofensivas porque `has_role(auth.uid())` falha sem login, mas fora do padrão.
- Amostra de funções sem verificação de JWT (por leitura): `homi-chat` usa `requireRealUser`; `materiais-search` e `vitrine-public` usam `getUser`; `pagina-empreendimento-resposta` tem limite por IP/telefone; `visita-public`, `referral-public`, `site-events` não mostraram verificação nas primeiras ocorrências — NÃO conclusivo (podem ser públicas por natureza ou validar adiante). Spike S6.
- Funções antigas por chave fixa (A1–A3): zero consumidores no código. Dependência externa desconhecida = BLOQUEADOR B1 para remediação em produção, não para o sandbox.
- Rollback: para A1–A3 não haverá rollback que restaure acesso anon com chave fixa. Rollback seguro = recriar acesso apenas pelo servidor, com chave nova em hash, para o consumidor identificado.

## 13. Requisitos reais de conexão com o ChatGPT (documentação, não testado)
- ChatGPT aceita servidor MCP remoto por Streamable HTTP ou SSE, com OAuth; cliente pode se registrar por CIMD, DCR ou cliente pré-definido, com PKCE; o servidor deve publicar `/.well-known/oauth-protected-resource`, o servidor de autorização deve publicar metadados e o parâmetro `resource` deve ser repetido no fluxo [1](https://developers.openai.com/api/docs/guides/custom-mcp-server) [3](https://developers.openai.com/plugins/build/auth).
- Lovable: MCP com OAuth agindo como o usuário logado é suportado neste tipo de projeto, exige app publicado [documentação Lovable].
- Tokens: emissor direto `https://<ref>.supabase.co/auth/v1`, audiência `authenticated`, sem escopos de aplicação (escopos só de identidade); exigência de `client_id` no token rejeita tokens copiados da sessão. Revogação: remover a conexão/sessão do usuário + kill switch próprio; tokens já emitidos valem até expirar (padrão 1 h) — por isso o gateway checa flag e conexão a cada chamada.
- Hipótese H1 (fonte de terceiros, não oficial): em conta pessoal Pro, servidor MCP próprio pode ficar só com leitura; ações completas em planos Business/Enterprise [4](https://felloai.com/chatgpt-connectors/). Spike S1 com a conta do Lucas. Fallback: ações P1 pela extensão e pelo HOMI nativo; ChatGPT só leitura.
- Hipótese H2: celular e automações agendadas do ChatGPT não chamam ferramentas próprias. Por isso briefings/alertas permanecem gerados no servidor.

## 14. Gateway compartilhado
```text
ChatGPT ─MCP/OAuth─┐
Extensão ─sessão───┼─> Camada de ferramentas única (contratos tipados)
HOMI nativo ─sessão┘     1 checa flag global e da ferramenta
                         2 checa conexão ativa e allowlist (sandbox/homologação)
                         3 limite por usuário (ex.: 60 chamadas/min)
                         4 executa RPC connect_* com o token do usuário (RLS)
                         5 grava auditoria minimizada
```
Sem chave de serviço, sem SQL livre, sem chave de IA no navegador.

## 15. Contratos
Ferramentas sintéticas iniciais (sandbox):
- `get_my_profile()` → {nome, papel, equipe}
- `get_daily_briefing(data?)` → {tarefas, visitas_hoje, visitas_registrar, leads_novos, desatualizados, frase}
- `search_leads(termo, etapa?, limite≤20)` → [{id, nome, etapa, temperatura, dias_sem_toque, telefone_mascarado}]
- `get_lead_context(lead_id)` → {resumo, etapa, produto, proxima_acao, ultimas_3_atividades, notas_marcadas_nao_confiaveis}

P0 restantes (leitura): get_lead_timeline(lead_id, limite≤30); get_my_tasks(periodo); get_my_agenda(data); get_crm_health(); search_developments(termo, zona?, faixa?); get_development_details(id) só ativos; search_materials(termo, produto?) com link assinado 10 min; search_uhome_knowledge(pergunta); get_performance(periodo); get_team_summary(periodo) só gestor+; get_alerts().
P1 (A1/A2): prepare_whatsapp_message → texto + wa.me, nunca marca enviado; register_activity(lead_id, tipo, observacao≥10, chave_idempotencia); create_followup_task; save_commercial_note; save_action_plan; save_generated_material; schedule_visit, update_lead_interest, stage change → prepare_* devolve resumo + token de uso único (5 min, mesmo usuário, mesmo lead) e confirm_* executa.
P2: envio oficial confirmado (A3), matching, forecast, marketing, financeiro leitura, simulação de fluxo, one-on-one, preferências de aviso.
Idempotência: tabela `connect_idempotencia (usuario, chave, ferramenta)` única; repetição devolve o primeiro resultado.

## 16. Matriz de permissões e testes por papel
| Ferramenta | corretor | gestor | diretor/admin | backoffice/rh |
|---|---|---|---|---|
| perfil, briefing, alertas, agenda, tarefas | próprio | próprio | próprio | negado no MVP |
| leads, contexto, linha do tempo | próprios + parceria | + equipe | todos | negado |
| saúde CRM, desempenho | próprio | equipe | empresa | negado |
| resumo de equipe | negado | equipe | todas | negado |
| empreendimentos, materiais, conhecimento | sim | sim | sim | negado |
| P1 ações | próprios leads | equipe | todos | negado |
Teste por célula: um usuário sintético por papel, esperado permitido/negado, incluindo parceria ativa vs encerrada e gestor de outra equipe.

## 17. Privacidade, logs e WhatsApp
- Logs: usuário, ferramenta, horário, duração, resultado, id do lead; nunca nome, telefone, mensagem ou resposta. Retenção sugerida 12 meses.
- LGPD em conta pessoal: tela de consentimento avisa que o que for enviado ao ChatGPT fica na conta pessoal e não é apagado ao desconectar; telefone mascarado por padrão; sem CPF; mínimo necessário por ferramenta.
- WhatsApp: só seleção explícita da mensagem pelo corretor; sem leitura de histórico, grupos, varredura ou envio automatizado no WhatsApp Web; wa.me + copiar; "enviado" só por confirmação manual. Cloud API/Coexistence: estudo futuro só para números profissionais elegíveis.

## 18. Extensão (Manifest V3, fase futura)
Permissões: `sidePanel`, `activeTab`, `storage`, `contextMenus`; host só do endereço do gateway. Fluxo: corretor seleciona texto → menu "Enviar ao HOMI" → painel lateral mostra sugestão e pede vínculo com lead. Login pela conta do CRM; IA no servidor; nenhuma chave no cliente. Distribuição inicial por instalação manual só do Lucas.

## 19. Studio, alertas, multiempresa, distribuição
- Studio: só fotos, books e preços oficiais de `empreendimento_fichas`/`overrides`/materiais; nunca inventar valor.
- Alertas: continuam no servidor (`homi_alerts`, `homi-briefing`).
- Multiempresa: `organizacao_id` só nas tabelas `connect_*` do gateway; CRM não migra.
- Distribuição: só Lucas até aprovação final; nada em loja/diretório.

## 20. Backlog por fases e critérios de aceite
| Fase | Entrega | Aceite objetivo |
|---|---|---|
| F0 | Este plano | Aprovado por escrito |
| F1 Sandbox | Projeto novo, backend próprio, esquema espelho, dados sintéticos (3 corretores, 1 gestor, 1 diretor, 50 leads) | Nenhuma referência ao banco do CRM; grep sem ref do CRM |
| F2 Gateway | tabelas connect_* (flags off, allowlist, auditoria, idempotência, confirmações), OAuth do sandbox | Kill switch recusa 100% |
| F3 4 ferramentas sintéticas | MCP no sandbox | Testes 22 passando |
| F4 Homologação Lucas | conexão no ChatGPT pessoal do Lucas ao sandbox | Spikes S1–S3 respondidos |
| F5 P0 completo (sandbox) | 15 ferramentas | matriz 16 100% |
| F6 P1 (sandbox) | ações com confirmação | idempotência e token único provados |
| F7 Remediação produção (trilha separada) | A1–A7 | B1 resolvido, autorização própria |
| F8 Dados reais | ligação ao CRM | autorização própria + go/no-go |
| F9 Extensão | MV3 | revisão de permissões |

## 21. Testes
- Unitários: classificação de papel, máscara de telefone, validação de entrada, token de confirmação.
- Integrados: cada RPC connect_* com 5 usuários sintéticos.
- E2E: cliente MCP de teste fazendo OAuth+PKCE contra o sandbox; depois ChatGPT do Lucas.
- Negativos: sem token, token sem client_id, fora da allowlist, flag off, lead alheio, gestor de outra equipe, parceria encerrada, confirmação reutilizada/expirada/de outro usuário, idempotência repetida, instrução escondida em nota.
- Regressão (antes de F7/F8): Pipeline, Roleta, Minha Rotina, HOMI nativo, Respostas de reengajamento — no computador e 390px.
- Observabilidade: contagem de chamadas, recusas, latência p95 < 2 s, alerta se recusas > 20/h.

## 22. Custos (premissas, estimados)
- Sandbox Lovable: plano atual; banco pequeno. Uso de IA no gateway: zero nas ferramentas de leitura (o ChatGPT do usuário raciocina). Extensão/Studio usam IA do servidor: premissa 20 usuários × 30 pedidos/dia × ~2 mil tokens — validar preço na fase F9. ChatGPT: custo de cada conta pessoal, fora do CRM.

## Spikes (hipóteses a provar, futuros)
S1 conta pessoal do Lucas: conecta, lê, aceita ação? · S2 celular · S3 automações agendadas · S4 portabilidade sandbox→CRM · S5 `with_check` de pipeline_atividades · S6 verificação de `visita-public`, `referral-public`, `site-events` · S7 algoritmo do token no CRM.

## Bloqueadores
B1 consumidor externo da chave fixa (bloqueia F7). B2 resultado de S1 (define se P1 vai ao ChatGPT ou à extensão). B3 S7 (bloqueia F8).

## Etapas de aprovação expressa (nenhuma solicitada agora)
1 Plano final · 2 Build do sandbox isolado · 3 Testes técnicos sintéticos · 4 Homologação exclusiva do Lucas · 5 Autorização separada para dados reais · 5b Autorização separada para qualquer mudança em produção (inclui F7) · 6 Aprovação final antes de qualquer outro usuário.

## Checklist go/no-go (antes de dados reais)
[ ] B1–B3 resolvidos · [ ] A1–A3 corrigidos em produção · [ ] testes negativos 100% · [ ] kill switch testado · [ ] consentimento LGPD aprovado · [ ] auditoria sem dado pessoal conferida · [ ] Lucas homologou no sandbox · [ ] rollback de cada fase escrito sem reabrir A1.

## Decisões pendentes
D1 consumidor da chave fixa · D2 aceitar Opção A (projeto separado) · D3 aposentar homi_consulta · D4 remediação A6/A7 como trilha própria · D5 retenção · D6 rotação de chaves · D7 plano ChatGPT do Lucas (pessoal Plus/Pro ou Business) · D8 telefone mascarado sempre?
