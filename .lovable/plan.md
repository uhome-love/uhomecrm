# Auditoria e plano — LIA Hub (somente estudo, nada será construído)

Nada será construído nem alterado em produção sem aprovação expressa do Lucas depois desta auditoria. A LIA antiga, a Roleta e o Pipeline continuam como estão.

## 1. O que já existe (conferido nesta rodada)

```text
Peça                         Situação            O que fazer
lia-chat (113 mil carac.)    viva até 18/11      isolar; usar só como fonte de regras/exemplos
lia-brain (+prompt, travas)  geração 2, parada   reaproveitar ideias de "travas"; não o código
lia-whatsapp / lia-webhook   Evolution, Canoas   desligar só no fim da migração
lia-followup / lia-cron      cadências antigas   inventariar e congelar
lia-reengajar-* / recupera   reengajamento Lia   comparar com Central de Reengajamento
lia-laboratorio/modo-teste   simulação           reaproveitar o conceito no Laboratório
ia_* (42 leads, última       caixa isolada, morta backup e arquivar
  mensagem 09/08)
lia_conversas (3.519,        histórico real      exportar para treino e métricas
  última 18/11), lia_estado (255)
lia_acervo (9) / lia_produtos conhecimento curto  migrar para fichas com dono e validade
homi_documents (514)/chunks   base HOMI           fonte de conhecimento de produto (leitura)
src/components/lia-hub (40)  painel da Lia no CRM reaproveitar telas como referência visual
/lia-teste (LiaTeste.tsx)    tela de teste       manter até o Hub ter Laboratório
whatsapp-webhook, Central    reengajamento real  continua no UhomeSales (dono de lead)
  de Reengajamento, templates
AgendaVisitas, registrar_    visitas e pós-visita fonte oficial da agenda; Hub só consulta/reserva
  resultado_visita
Materiais (/materiais)        links por produto   fonte para "material só por função"
uhome-ia-core, whatsapp-     respostas automáticas revisar e desligar se não usados
  ai-reply                    antigas
```

Problemas confirmados por diagnóstico anterior: três LIAs empilhadas, prompt gigante no código, marcador [[midia:...]] vazando (35 casos), geração 2 nunca enviou, identidade por últimos 8 dígitos do telefone.

## 2. Hub separado x dentro do CRM

Recomendação: **projeto Lovable separado, com banco próprio**, conectado ao UhomeSales por API e eventos.

- Separado. Prós: isolamento real (hoje preview e produção usam o mesmo banco), kill switch sem risco à Roleta, custo de IA medido à parte, testes sem tocar indicadores nem Meta. Contras: contratos de integração para construir, dois lugares para publicar, uma camada de sincronização.
- Dentro do CRM. Prós: mais rápido no começo, menos integração. Contras: repete o problema das três LIAs, mistura conversa com funil, qualquer erro afeta a operação, difícil homologar isolado.
- Custos: o separado pede 1 projeto e 1 backend a mais (uso baixo no piloto); a IA custa o mesmo nos dois.

## 3. Protótipo navegável proposto (só desenho, com dados de exemplo)

1. Conversas ao vivo: lista com etapa da conversa, produto, tempo sem resposta e botões Assumir, Pausar e Devolver à LIA.
2. Fila de SLA: repasses esperando aceite do corretor, com cronômetro e alerta à supervisão.
3. Agenda: horários por produto e capacidade, reservas temporárias com expiração e confirmações.
4. Conhecimento/fichas: ficha por produto com dono, validade e status (rascunho, validada, vencida).
5. Materiais: o que pode ser enviado por produto, com o histórico de envios.
6. Cadências e campanhas: follow-up, nutrição, reengajamento e reativação, com templates Meta e vencimento.
7. Laboratório: conversas simuladas, roteiros de teste e avaliação por intenção.
8. Métricas: visitas marcadas e realizadas, custo por visita realizada e grupo controle.
9. Configurações: horários, produtos do piloto, kill switch geral e por produto.

O desenho é feito primeiro e só segue depois que o Lucas aprovar.

## 4. Contratos com o UhomeSales

- Eventos do CRM para o Hub: lead criado (lead_id e telefone normalizado), lead mudou de dono ou etapa, visita marcada, remarcada, cancelada ou realizada, opt-out, lead descartado ou arquivado.
- Comandos do Hub para o CRM (API, sem escrita direta): registrar atendimento da LIA, pedir reserva de horário, confirmar visita, transferir ao corretor, registrar opt-out, anexar resumo da conversa.
- Regras: versão no contrato, chave de idempotência por evento, eventos fora de ordem ordenados por versão do lead, reconciliação diária, opt-out processado primeiro, credencial de servidor com escopo mínimo, log de auditoria, nada de dados de clientes reais na homologação.
- Leituras: produtos ativos, fichas, materiais, disponibilidade de agenda, situação do lead.

## 5. Riscos, dependências e perguntas ao Lucas

- Riscos: templates vencem em 18/12, SLA de aceite do corretor (56% sem resposta em outubro), material errado enviado, conflito de agenda, custo de IA, conversa da LIA em paralelo com o corretor.
- Dependências: conta 360dialog e número oficial, aprovação dos templates, fichas do Bosque e do Arvoredo validadas pelo Homi, regra de capacidade da agenda.
- Perguntas:
  1. Aprova o Hub como projeto separado?
  2. Qual número de WhatsApp será usado no piloto, novo ou atual?
  3. Quanto tempo o corretor tem para aceitar o repasse e quem recebe o alerta?
  4. Quem é o dono de cada ficha?
  5. Qual o teto de custo mensal de IA?
  6. Os textos novos dos templates estão aprovados para envio à Meta?

## 6. Backlog em fases (cada uma só começa com aprovação)

- Fase -1, templates: enviar os textos aprovados à Meta. Aceite: templates aprovados antes de 18/12. Fica fora: a LIA nova.
- Fase 0, fundação: projeto novo, papéis, kill switch, contrato v1 em modo leitura e backup verificável da LIA antiga. Aceite: Hub lê produtos e leads de teste sem escrever no CRM. Fica fora: IA e WhatsApp.
- Fase 1, inteligência básica: fichas, saída estruturada validada e regras da casa. Aceite: o Laboratório passa nos roteiros sem tabela, sem simulação e sem marcadores. Fica fora: envio real.
- Fase 2, execução comercial: agenda com reserva, materiais por função e transferência ao corretor. Aceite: testes de conflito e expiração aprovados. Fica fora: piloto.
- Fase 3, supervisão: conversas ao vivo, Assumir/Pausar e fila de SLA. Aceite: supervisor assume em menos de 10 segundos. Fica fora: métricas avançadas.
- Fase 4, laboratório e testes: banco de casos e avaliação comportamental. Aceite: aprovação do ChatGPT e do Homi.
- Fase 5, modo sombra: a LIA propõe respostas sem enviar, sobre leads reais. Aceite: concordância mínima definida pelo Lucas. Fica fora: envio.
- Fase 6, piloto Bosque/Arvoredo: envio real com grupo controle por 30 dias ou mais. Aceite: custo e conversão em visitas realizadas. Depois da estabilidade e com autorização, a LIA antiga é desligada e removida.
