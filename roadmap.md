# Roadmap — Vendas 2026
- [x] Correções aprovadas: Rafaella Tomasi, Shift do Alexandre Marques (19/05), parcerias de José Lauro e Edson Lopes
- [x] Parceria de venda assinada protegida
- [x] Ranking de corretores sem gerentes (Vendas conferida no computador e no celular)
- [x] AWA 1908 registrado sem comprovante por exceção única autorizada e auditada; duas compras e 137 vendas / R$ 75.245.023,29 conferidos no computador e celular
- [x] Performance anual conferida sem gerentes no computador/celular; Ranking de Equipe legado e Painel CEO abertos nos dois tamanhos
- [ ] Auditoria completa ainda depende dos valores oficiais das 15 vendas sem VGV final; não declarar 100% confirmado
- [ ] Diferença de R$ 0,01 no rateio de Claudir Luis da Silva: correção não incluída no plano aprovado
- [ ] Exclusão de gerentes no ranking antigo de Negócios e placares: ainda não confirmada ponta a ponta; fora da exceção AWA

# Auditoria 360° (somente leitura) — 17/12/2026
- [x] Etapas A a E concluídas; pacote UHOME_SALES_MASTER_ECOSYSTEM_AUDIT_2026.zip (31 documentos + pastas) entregue nos Arquivos; nada do CRM alterado
- [ ] Decisões do CEO listadas no documento 30 do pacote (definição oficial dos indicadores, origem/produto obrigatórios na venda, reengajamento ativo × regra manual, achados de segurança, saúde das rotinas)
- [ ] Não verificado: destino/execução das rotinas agendadas, backups, painéis de terceiros, cruzamento por contato das 33 vendas cadastradas no ato

# Segunda compra do mesmo cliente — 21/12/2026
- [x] Servidor: cliente em Ganho abre nova compra por pedido explícito; travas de unidade repetida e de uma negociação por vez; reagendar visita; "Encerrar esta negociação" devolve ao Ganho (testado com reversão, docs/nova-compra-validacao.sql)
- [x] Registro da visita: aviso "já comprou", formulário de nova compra com o empreendimento da visita, conferido no computador e no celular sem salvar
- [x] Ficha do cliente: "Compras deste cliente", botão "Registrar nova compra", selo "Nova compra" no cartão, intermediação separada por compra
- [ ] Não feito pela tela: salvar a nova compra até o Ganho com intermediação e comprovante (exige documentos reais; regra conferida só no servidor). Acompanhar a primeira venda real: Márcio Quintana / Connect JW
- [ ] "Reativar lead" no cartão de situação de cliente em Ganho continua levando para Atendimento; decidir se deve sair de lá

# MCP — Fase 0 + MVP de leitura aprovado em 23/12/2026
- [x] Proteção transversal autorizada por Lucas (23/12): token de agente só alcança as três consultas, em modo somente leitura; funções do CRM e arquivos recusam; revogação e inativação valem na chamada seguinte (docs/mcp-homologacao-fase0.md)
- [x] Autorização OAuth ativada; servidor do conector com quem_sou_eu, meu_dia e buscar_lead escrito e exercitado em ambiente local com token real
- [x] Tela "Conectar agente" + retorno do login (autorizado por Lucas em 01/01/2027): conexão completa, cancelar, pedido vencido, "Agentes conectados" com Revogar, computador e celular 390 px, homologados no preview (docs/mcp-homologacao-fase0.md)
- [ ] Decisão de Lucas: o "Sair" normal do CRM encerra todas as sessões da conta e derruba os agentes conectados (a pessoa precisa conectar de novo); não alterado
- [ ] Decisão de Lucas: atalho para "Agentes conectados" dentro do CRM (hoje só pelo endereço /conectar-agente)
- [x] Publicado em 01/01/2027 com autorização de Lucas; conector conferido no endereço oficial com usuário de teste (conexão completa e revogação pela tela)
- [ ] Primeiro teste de Lucas pelo Muse (depois Claude/GPT)
- [ ] Dois alertas de segurança altos, anteriores a esta etapa: tabela de faixas de comissão e semanas do quiz Summer legíveis por qualquer pessoa logada; decidir se restringe
- [ ] Não homologado: gerente com equipe real, diretor, leitura em tempo real com token de agente
- [ ] Clientes de teste "Homologacao Conector (teste)" (2) e "Homologacao Tela Conectar (teste)" (4) ficaram registrados no serviço de autorização, sem acesso (revogados)

# Campanha Summer 2027 — plano aprovado em 30/12/2026
- [x] Banco: metas, quiz (8 semanas, 30 perguntas), prêmios da equipe, placar e mural; acessos mínimos aplicados
- [x] Fase 1: tema, sol da meta, missão do corretor, corrida da equipe, missão da Uhome, placar da TV, comemoração, login, prévia só de admin
- [x] Fase 2: página /campanha-summer com as 8 abas
- [x] Fase 3: quiz com uma tentativa, nota e tempo no servidor (roteiro em docs/summer-validacao.sql)
- [x] Produtos: High Garden Petrópolis cadastrado em S3 - Alto Padrão e Grand Park Moinhos ativado em S1 - Moradia, com apelidos só das variações do nome
- [x] Meta por equipe definitiva: R$ 7 mi cada (soma 21 mi; Uhome 20 mi)
- [x] Início da contagem em 01/01/2027 (era 04/01): telas, textos e testes; semanas e quiz sem mudança; aviso de sexta só a partir de 04/01; conferido no navegador em 31/12, 01/01, 04/01 e 08/01
- [x] Banco: migration `summer_inicio_01_janeiro` aplicada após 19h BRT de 30/12; só 3 datas nas 2 funções, com SECURITY DEFINER, search_path e permissões preservados
- [ ] Placar da TV: o Summer entrou como faixa no placar do dia; tela inteira igual ao desenho 02 depende de decisão do Lucas
- [ ] NÃO publicar sem ordem do Lucas (30/12/2026; leva junto o conector de agentes ainda sem a tela "Conectar agente")
- [x] Validação final de 30/12/2026 no navegador (1280 e 390 px, quinta e sexta simuladas): 8 abas, cards sem logo, mensagens, quiz completo, 4 perfis, mural/comemoração/TV com vendas simuladas, sons, login, TV e fora do período
- [ ] Fora de src/summer (só relatado): aba "Campanha Summer 2027" que ficou aberta continua na barra de abas depois de 28/02; a TV não anuncia nem toca som na primeira visita do dia
- [ ] Não conferido: gravação com token real do conector (bloqueio vale por construção), venda real no banco, compartilhamento de card no WhatsApp em celular real
