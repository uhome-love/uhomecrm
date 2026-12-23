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
- [x] Revalidado o bloqueio inicial: OAuth não fornece permissão comercial só leitura; há funções existentes que autenticam usuário e gravam com cliente privilegiado, fora do helper compartilhado.
- [ ] Decisão de Lucas antes de ativar OAuth: autorizar proteção transversal dos tokens OAuth na Data API/RPC e nas funções existentes; proteger apenas o catálogo MCP não atende à homologação exigida.
- [ ] Mockup e aprovação do consentimento/retorno de login antes de alterar as telas.
- [ ] Após resolver o bloqueio: OAuth gerenciado, consentimento e retorno de login; sem armazenamento próprio de tokens.
- [ ] Servidor MCP remoto com quem_sou_eu, meu_dia e buscar_lead; somente leitura e escopo por ferramenta.
- [ ] Homologar usuário e lead de teste: isolamento, escrita negada também fora do MCP, inativação e revogação imediata.
- [ ] Instruções do primeiro teste de Lucas; sem kit, rollout, escrita, mensagens ou publicação automática.
