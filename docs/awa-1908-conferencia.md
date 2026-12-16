# AWA 1908 — conferência de 16/12/2026

Lucas autorizou explicitamente uma exceção única no chat para dispensar o comprovante do ato. Autorização registrada em financeiro_historico com o usuário admin de Lucas; nenhuma evidência ou pagamento foi inventado.

- Venda: 873f48c8-1545-4e50-ae3e-ffda2879981d, Alexandre Marques de Fraga, AWA 1908, Cássio Ferreira, 18/09/2026, R$ 379.100,00, equipe histórica Gabriel.
- Intermediação real: 023cc98d-f4d3-4c50-8499-5992e97fc7e4, documento existente, vinculada só à nova compra.
- Shift 1301: 4eb3b379-5a1a-4f8c-843f-2201efa7a8f5, 19/05/2026, R$ 433.869,00; todos os campos permaneceram iguais na transação.
- 2026: 137 vendas ativas assinadas, R$ 75.245.023,29.
- Exceção aceita só os identificadores, corretor, unidade, data e valor exatos com histórico autorizado. Outras vendas continuam exigindo comprovante; AWA continua exigindo intermediação existente. Testes em docs/awa-1908-validacao.sql executados com sucesso, sem alterar dados de clientes.
- Preview computador 1280px e celular 390px: total anual, duas compras, ranking de Vendas sem gerentes e Cássio com R$ 1.111.620,00. Performance anual sem gerentes também conferida; Ranking legado e CEO abertos, sem ações em clientes reais.

## Limites da auditoria
A soma de v_fato_venda é R$ 75.245.023,30 (R$ 0,01 acima do total de negócios), por arredondamento da parceria de Claudir Luis da Silva: R$ 508.721,35 dividido em duas parcelas de R$ 254.360,68. Não corrigido, fora desta autorização. Há ainda 15 vendas usando VGV estimado sem confirmação documental do valor final. O ranking legado de Negócios usa usePerformanceDashboard, caminho diferente do filtro anterior; sua exclusão de gerentes e os placares não foram confirmados ponta a ponta. Não chamar a auditoria anual de 100% concluída.
