# Auditoria técnica e plano — Conector MCP UhomeSales

Somente planejamento. Não autoriza código, migrations, ativação OAuth, dados, envio ou publicação. Substitui o plano anterior por ser outra solicitação; interesse/Fila CEO continua pendente. Roadmap não foi editado neste modo.

## 1. Parecer e evidências reais

Viável no stack atual, condicionado à homologação de identidade, autorização e interoperabilidade. Não exige IA própria ou migração de framework.

Confirmado em 23/12/2026 por código, catálogo e policies:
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

Autorar em src/lib/mcp, uma ferramenta por arquivo, usando @lovable.dev/mcp-js e mcpPlugin Classic. SDK gera supabase/functions/mcp/index.ts: não editar nem implantar separadamente. MCP só ativa por publicação futura autorizada.

É adaptador, não segundo motor comercial. Não importar hooks React para o servidor; reutilizar RPCs e extrair seletores puros necessários sem copiar regras de saúde, etapas, jornada ou Roleta.

Por chamada: sub validado → profiles.user_id → profileId distinto → user_roles → equipe ativa. Papel vem de user_roles, cargo só apresenta. Cliente não informa identidade/papel/gerente como autoridade; filtros recebidos só reduzem escopo.

| Papel | Escopo proposto |
|---|---|
| Corretor | Leads próprios; parceria depende de decisão explícita |
| Gerente | Próprios + corretores ativos de team_members sob sua gestão |
| Admin/CEO | Consolidado minimizado, sem finanças sensíveis por padrão |
| Diretor | Preservar papel existente; aprovar consolidado ou equipes delegadas |
| RH/outros | Ferramentas comerciais negadas por padrão |

Reutilizar resolve_managed_brokers/is_lead_in_my_team, incluindo diretoria_equipes quando autorizado. pipeline_leads/visitas usam authId; negocios usa profileId. Compatibilidades históricas de visitas devem ser preservadas.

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

rpc_carteira_saude fixa escopo não-admin; rpc_performance_roleta autoriza gestão. rpc_metricas aceita filtros opcionais sem checagem explícita auth.uid na definição: não serve sozinho como contrato de autorização. Views homi_* pesquisadas não concedem SELECT a authenticated; não ampliar grants.

Gate crítico: token OAuth authenticated pode alcançar Data API/RPCs fora do catálogo. Catálogo só leitura NÃO prova token só leitura. Fase 0 deve testar claims e acesso direto; se necessário, restringir tokens OAuth nas policies/transações por client_id/capacidade, sem afetar sessões normais. Não liberar piloto enquanto capacidades concedidas puderem ser contornadas.

## 4. OAuth, revogação e três clientes

Ativar provedor OAuth gerenciado só após aprovação; não construir emissor/refresh próprios. Validar authorization code+PKCE, state, resource/audience, issuer descoberto, expiração e claim client_id. SDK rejeita sessão copiada. Assinatura real/JWKS precisam de teste; nenhum token foi inspecionado nesta auditoria.

Consentimento em /.lovable/oauth/consent, com helpers OAuth e cliente atual. Preservar URL completa ao passar por /auth e qualquer signup/login habilitado, validando next no mesmo domínio. Testar aprovar/negar, expiração, troca de conta e reconexão. Site URL atual é o endereço publicado padrão; domínio principal precisa de homologação. Domínio da tela não obriga emissor OAuth ao mesmo domínio.

Usar identidade OAuth e capacidades internas, não escopos crm.* fictícios. Provedor gerencia concessões; conector decide ferramentas por usuário/cliente/capacidade. Desconexão usa revogação gerenciada + bloqueio interno por usuário/client_id se necessário, sem tokens em tabelas. Inativação bloqueia próxima chamada e revalida antes da transação; não apaga o que já chegou ao agente.

Mesmo servidor para clientes compatíveis, com callbacks/registro próprios. Claude e ChatGPT documentam MCP remoto/OAuth; Muse documenta conectores, mas fluxo customizado/agendamento na conta do Lucas precisa de prova. DCR primeiro; cliente pré-registrado se suportado. Sem OAuth compatível: pausar plataforma, nunca trocar por acesso público ou sessão colada.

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

Novas consultas delimitadas para identidade/varredura podem ser necessárias; só criar views após medir e verificar reutilização. Respostas incluem gerado_em, BRT, escopo, fonte, limite/cursor, cobertura e desconhecido quando uma fonte falha.

Prioridade inicial explicável: visita próxima/resultado pendente, SLA de lead novo, tarefa/ação vencida e negócio parado; temperatura/valor como desempate. Não alegar probabilidade de venda validada. Agente externo prepara texto, MCP não invoca outra IA.

Proatividade: leitura sob demanda primeiro; agendamento pertence ao cliente externo. Homologar briefing manual, depois rotina no Muse. Não prometer cron/push universal. Sem novidade, silêncio; dedup entidade+estado/prazo, cursores por usuário/concessão e reconciliação periódica. Não criar scheduler CRM no MVP.

Performance: catálogo estima ~105 mil atividades, 87 mil tarefas e 64 mil notificações. Evitar N+1, timeline/mídia global e Roleta calculada para todos por chamada. Lotes, limites 20–50, janelas curtas, cursor estável e planos medidos antes de índices. Metas a validar: p95 ≤2s simples/≤5s varredura. Cache isolado por usuário/concessão/escopo; nunca prolongar autorização.

## 6. Imóveis e sugestões

buscar_imoveis filtra ativo/situação compatível, data da fonte e poucos campos comerciais. opcoes_para_lead verifica lead antes de perfil_interesse/lead_property_profiles/matches e cruza property ativa atual. Score explica critérios, não garante adequação/financiamento.

lead-property-match usa lead_property_profiles, não perfil_interesse. Código consultado usa cliente privilegiado, grava matches e não contém validação do chamador: não chamar como leitura nem copiar autorização. Implantação/acessibilidade real não testadas; investigar separadamente antes de reutilizar.

Fichas têm updated_at, não validade explícita. Até fonte vigente comprovada: “preço/estoque a confirmar”, sem promessa ou peça com preço antigo. Renovação da sincronização/ficha bloqueia oferta confiável, não o MVP básico de leitura.

## 7. Escrita fase 3 e ação externa fase 4

Começar follow-up/nota confirmado + criar tarefa; depois próxima ação/conclusão; etapas/visitas/negócios só após homologação específica.

Transação: perfil ativo/concessão/escopo → reserva idempotente → lock entidade → versão esperada → regra comercial → audit_log → resultado → commit. Unicidade (usuário,cliente,ferramenta,chave); mesma chave/payload retorna resultado, payload diferente recusa. Não usar “consultar e depois inserir” como proteção concorrente.

audit_log tem request_id, mas índice único encontrado é específico de lia_recuperacao. Planejar registro mínimo idempotente após buscar reutilização, sem tokens. Audit+execução no mesmo commit, IDs/antes/depois minimizados, sem transcrição, CPF ou credenciais.

RegistrarAtividadeModal encadeia várias escritas, não é transação atômica. Jornada/resultado de visita têm RPCs com locks/validação: reutilizar. homi_registrar_atividade usa chave estática/identidade por telefone, incompatível com OAuth individual.

Conclusão de tarefa exige contato+observação ≥10 letras. Visita futura não vira realizada; Ganho/nova compra/documentos mantêm regras atuais. boolean “aprovado” do modelo não prova pessoa: confirmação vinculada ao payload/versão por UI/receipt confiável; senão, confirmar na tela CRM.

Envio externo requer canal oficial, aprovação por mensagem, opt-out e idempotência de envio distinta do registro. Nunca registrar rascunho como contato enviado. Automação de cadência, redistribuição, Roleta, contrato e finanças ficam fora do MVP.

## 8. Fases homologáveis, esforço e menor MVP

Estimativas de engenharia, não prazo contratual; excluem espera de provedor/aprovações.

| Fase | Viabilidade / entrega | Esforço |
|---|---|---|
| 0 | Condicional: OAuth, consentimento, identidade, revogação e isolamento direto/MCP | 4–7 dias úteis |
| 1 | Leitura/varredura com fontes canônicas, teste Lucas | 4–7 dias |
| 2 | Kit, teste instalação, 3–5 pessoas | 2–4 dias + piloto 2–4 semanas |
| 3 | Escrita confirmada, atômica/idempotente | 6–10 dias |
| 4 | Envio aprovado/opt-out/dedup | 5–8 dias |

Menor MVP: quem_sou_eu, meu_dia e buscar_lead, com pendências priorizadas. Lucas testa admin e corretor de teste; depois alertas/varredura completa. Busca com preço vigente, finanças, escrita e envio ficam fora. Mockups de consentimento/conexões/confirmação precedem código; cada entrega aprovada antes da próxima.

Homologar usuários A/B/gerente/admin e leads is_teste: ID alheio, troca de cargo/equipe, inativação, expiração/revogação e Data API direta. Operacional exclui testes; homologação permite só testes, definido no servidor. Conferir telas e banco em desktop/390px, nunca salvar em lead real. Testar regressão de tarefas, visitas, etapas e parcerias. Kit pronto só se corretor instalar sem ajuda em menos de 5 minutos e receber dados corretos.

## 9. Decisões e limites

Lucas: incluir parcerias no escopo? Diretor consolidado ou equipes delegadas? Pessoas do piloto, horários/primeiras escritas? Política de vigência e responsável por fichas? Muse obrigatório para liberar MVP ou Claude/GPT podem validar transporte primeiro?

Não comprovado: OAuth real/PKCE/refresh/revogação por cliente, conta Muse, latência, implantação do matching, segurança de todos os RPCs fora do catálogo e aprovação externa. Não houve conexão de agente, envio de dado a terceiros, teste com token, escrita, migration, ativação ou publicação. Venda multi-imobiliária exige isolamento por empresa próprio; não está aprovada nem demonstrada aqui.
