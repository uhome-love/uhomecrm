# Auditoria técnica e plano — Conector MCP UhomeSales

Somente planejamento: sem código, migrations, ativação, dados, envio ou publicação. Substitui o plano anterior; interesse/Fila CEO segue pendente.

## 1. Parecer e evidências reais

Viável no stack atual, condicionado à homologação de identidade, autorização e interoperabilidade. Não exige IA própria ou migração de framework.

Evidências de código, catálogo e policies em 23/12/2026:
- React 18, Vite 5, React Router 6 e cliente Cloud existente. Não encontrei SDK/plugin MCP ou consentimento MCP nos caminhos pesquisados.
- OAuth server DESLIGADO, sem consentimento/DCR configurados. /auth redireciona a / sem preservar consentimento. Sessão do CRM não equivale a autorização para agentes.
- Profiles ativos: 1 admin, 23 corretores, 4 gerentes, 1 RH. user_roles já contém diretor, inclusive em um perfil ativo: ausência de cargo textual não significa ausência de papel.
- profiles.ativo é legível; email/telefone/CPF têm privilégios restritos por coluna. Não usar SELECT *.
- properties tem 25.133 ativos, estoque_status nulo nos grupos consultados e synced_at entre 25 e 28/03/2026. “Ativo” não prova estoque/preço vigente em dezembro.

Correções obrigatórias: não criar tabelas próprias de clientes OAuth/tokens/refresh; não prometer crm.read/crm.write como escopos comerciais nativos; retirar fallback de token pessoal/sessão copiada; não prometer instalação/agendamento universal em um toque.

## 2. Encaixe, identidade e escopo

```text
Muse / Claude / GPT → HTTPS Streamable HTTP + OAuth individual
 → MCP gerado pelo SDK → identidade, perfil ativo, concessão e escopo
 → cliente Cloud COM token do usuário → consultas/RPCs comerciais
```

Usar src/lib/mcp, @lovable.dev/mcp-js e mcpPlugin Classic. SDK gera supabase/functions/mcp/index.ts; não editar/deployar separadamente. Ativação por publicação futura autorizada.

Adaptador, não segundo motor: reutilizar RPCs/seletores puros, sem hooks React ou cópia de regras.

Por chamada: sub → profiles.user_id → profileId distinto → user_roles → equipe ativa. Cargo só apresenta; filtros recebidos só reduzem escopo.

| Papel | Escopo proposto |
|---|---|
| Corretor | Leads próprios; parceria depende de decisão explícita |
| Gerente | Próprios + corretores ativos de team_members sob sua gestão |
| Admin/CEO | Consolidado minimizado, sem finanças sensíveis por padrão |
| Diretor | Preservar papel existente; aprovar consolidado ou equipes delegadas |
| RH/outros | Ferramentas comerciais negadas por padrão |

Reutilizar resolve_managed_brokers/is_lead_in_my_team e diretoria_equipes. Pipeline/visitas usam authId; negócios profileId. Preservar compatibilidades históricas.

## 3. Onde RLS ajuda e atrapalha

| Evidência atual | Tratamento MCP |
|---|---|
| Leads por dono/equipe/admin/diretor/parceria | RLS reutilizável + recorte comercial mais restrito |
| Corretor lê também visitas dos colegas da equipe | Filtrar dono: RLS sozinha não cumpre “só seus” |
| Anotações: gestor tem ALL amplo | Validar acesso ao lead antes de ler/escrever |
| INSERT de atividades/tarefas pode exigir só created_by | Conferir lead e responsável, não apenas autor |
| properties autenticada inclui inativos | ativo=true e campos explícitos; sem raw/comissão |
| notifications/homi_alerts/memória são pessoais | Não entregar ao gerente alertas privados dos outros |
| audit_log permite leitura ampla a gestor | Não expor tabela; consultas restritas do conector |
| v_corretor_equipe/v_lead_timeline invoker=true | Candidatos seguros com recorte e minimização |
| v_kpi_*, status_roleta e jornada_mídia sem invoker=true | Não presumir isolamento; examinar fonte e autorização |

rpc_carteira_saude/rpc_performance_roleta têm autorização. rpc_metricas aceita filtros opcionais sem auth.uid explícito: não confiar sozinho. Views homi_* sem SELECT authenticated: não ampliar grants.

Gate crítico: catálogo só leitura NÃO prova token só leitura na Data API/RPC. Testar acesso direto e, se necessário, restringir tokens OAuth por client_id/capacidade sem afetar sessões normais. Sem isso, não liberar piloto.

## 4. OAuth, revogação e três clientes

OAuth gerenciado após aprovação; sem emissor/refresh próprio. Testar code+PKCE, state, resource/audience, issuer, expiração e client_id. Rejeitar sessão copiada. Assinatura/JWKS ainda não testados.

Consentimento em /.lovable/oauth/consent. /auth e signup/login preservam next validado. Testar aprovar/negar, expiração e troca de conta. Site URL atual é o publicado padrão; homologar domínio principal. Emissor não precisa do domínio da tela.

Identidade OAuth + capacidades internas, não grants crm.* fictícios. Revogação gerenciada + bloqueio por usuário/client_id se necessário. Sem tokens em tabelas. Inativação nega próxima chamada e revalida transação; não apaga dados já entregues.

Mesmo servidor, callbacks próprios. Claude/ChatGPT documentam MCP/OAuth; Muse precisa de prova na conta Lucas. DCR primeiro, pré-registro se suportado. Sem OAuth: pausar plataforma, nunca acesso público/sessão colada.

Fontes: [Claude OAuth](https://claude.com/docs/connectors/building/authentication), [ChatGPT MCP](https://developers.openai.com/api/docs/guides/custom-mcp-server), [Muse conectores](https://www.meta.com/help/superintelligence/1687253048996149/). Compatibilidade de transporte não garante experiência igual.

## 5. Ferramentas de leitura e varredura

| Ferramenta | Fonte / ressalva |
|---|---|
| quem_sou_eu | Colunas públicas profiles + roles + equipe; nunca devolver get_my_profile_full inteiro |
| meu_dia | Seletores Agenda/Homi: tarefas, visitas e leads; manter semântica da Agenda |
| leads_sem_contato | Pipeline e ciclo atual, não só data antiga de cadastro |
| leads_parados | Saúde canônica e ação futura; não régua nova de X dias |
| minhas_visitas | Visitas autorizadas/BRT; separar agendamento, presença e feedback |
| status_roleta | roleta_performance_status e regras canônicas; view antiga não é régua única |
| buscar_lead | Lead autorizado + timeline curta, completando atividades ausentes da view |
| resumo_funil | v_negocios_pipeline/fatos atuais; v_kpi_negocios deriva fases legadas |
| alertas_novos | notifications/homi_alerts próprios; cursor (created_at,id), sem marcar lida |
| materiais_produto | Fichas/materiais/documentos autorizados; condições só vigentes |
| varredura_proativa | Composição priorizada dessas fontes, não despejo de tabelas |

Novas consultas delimitadas podem ser necessárias; views só após medir reutilização. Respostas: gerado_em/BRT, escopo, fonte, cursor/cobertura e falhas explícitas.

Priorizar visita/feedback, SLA, tarefa vencida e negócio parado; valor/temperatura desempatem. Não inventar probabilidade de venda. Agente externo prepara texto, não MCP.

Proatividade: briefing manual primeiro, rotina Muse depois. Agendamento é do cliente externo; sem cron/push universal. Dedup por entidade+estado/prazo e cursores por usuário/concessão. Sem novidade, silêncio.

Catálogo: ~105 mil atividades, 87 mil tarefas, 64 mil notificações. Evitar N+1/scans globais; lotes 20–50, janelas curtas e cursor. Medir antes de índices. Metas, não medições: p95 2s simples/5s varredura. Cache por usuário/concessão/escopo.

## 6. Imóveis e sugestões

buscar_imoveis: ativo/situação/data da fonte/campos mínimos. opcoes_para_lead verifica lead antes dos perfis/matches e revalida property. Score não garante financiamento.

lead-property-match usa lead_property_profiles, grava com cliente privilegiado e não valida chamador no código: não reutilizar como leitura. Implantação/acessibilidade não testadas.

Fichas têm updated_at, não validade explícita. Sem fonte vigente: “preço/estoque a confirmar”, sem promessa/peça com preço antigo. Bloqueia oferta, não briefing.

## 7. Escrita fase 3 e ação externa fase 4

Começar nota/follow-up+tarefa; depois próxima ação/conclusão; etapas/visitas só após homologação.

Transação: ativo/concessão/escopo → reserva única → lock/versão → regra → audit_log/resultado → commit. Chave (usuário,cliente,ferramenta,idempotência): mesmo payload repete resultado; diferente recusa.

audit_log.request_id não tem unicidade MCP: índice encontrado é da Lia. Planejar registro mínimo idempotente reutilizável, sem tokens; auditoria no mesmo commit, sem conversa/CPF/credenciais.

RegistrarAtividadeModal não é atômico. Reutilizar RPCs jornada/visita com locks. homi_registrar_atividade por chave/telefone não atende OAuth individual.

Tarefa exige contato+observação ≥10 letras; visita futura não vira realizada; preservar Ganho/documentos. Boolean do modelo não prova aprovação: UI/receipt vinculado a payload/versão ou confirmação no CRM.

Envio: canal oficial, aprovação individual, opt-out e dedup separado do registro. Rascunho não é contato enviado. Cadência automática/redistribuição/Roleta/contrato/finanças fora do MVP.

## 8. Fases homologáveis, esforço e menor MVP

Estimativas de engenharia, não prazo contratual; excluem espera de provedor/aprovações.

| Fase | Viabilidade / entrega | Esforço |
|---|---|---|
| 0 | Condicional: OAuth, consentimento, identidade, revogação e isolamento direto/MCP | 4–7 dias úteis |
| 1 | Leitura/varredura com fontes canônicas, teste Lucas | 4–7 dias |
| 2 | Kit, teste instalação, 3–5 pessoas | 2–4 dias + piloto 2–4 semanas |
| 3 | Escrita confirmada, atômica/idempotente | 6–10 dias |
| 4 | Envio aprovado/opt-out/dedup | 5–8 dias |

MVP: quem_sou_eu, meu_dia, buscar_lead e pendências priorizadas. Lucas testa admin/corretor de teste. Depois alertas/varredura completa. Preço, escrita/envio fora. Mockups e aprovação por entrega antes de código.

Homologar A/B/gerente/admin com is_teste: ID alheio, cargo/equipe/inativação, expiração/revogação e Data API direta. Operacional exclui testes; homologação só testes por regra do servidor. Desktop/390px e regressão comercial, sem salvar lead real. Kit: instalação <5min sem suporte e briefing correto.

## 9. Decisões e limites

Lucas: incluir parcerias no escopo? Diretor consolidado ou equipes delegadas? Pessoas do piloto, horários/primeiras escritas? Política de vigência e responsável por fichas? Muse obrigatório para liberar MVP ou Claude/GPT podem validar transporte primeiro?

Não comprovado: OAuth/refresh/revogação real, conta Muse, latência, matching implantado, todos os RPCs e aprovação externa. Sem conexão, dados a terceiros, token, escrita, migration, ativação/publicação. Multi-imobiliária exige isolamento próprio, não demonstrado/aprovado.
