# Campanha Summer Uhome 2027

Campanha interna e externa de **01/01/2027 a 28/02/2027** (BRT), meta de **R$ 20 milhões**, no molde da campanha de Natal.
A contagem começa em 01/01 (decisão do Lucas em 30/12/2026; antes era 04/01). A volta ao presencial é em 04/01: as semanas não mudaram (semana 1 = 04 a 10/01, e os dias 01, 02 e 03/01 contam como semana 1) e o aviso de sexta só aparece a partir de 04/01 (`SUMMER_PRESENCIAL`), porque 01/01 é sexta e feriado. O Natal termina em 31/12, sem sobreposição.
Motivo: no verão o mercado desacelera e as construtoras abrem condições especiais. Qualquer venda conta para o VGV.

Produtos: Open Bosque, Open Arvoredo, Casa Tua Porto Alegre, Orygem, View 360, High Garden Petrópolis, Grand Park Moinhos e Golden Lake.

## Prêmios (decididos pelo Lucas em 30/12/2026)

- Corretor, por VGV assinado na campanha: R$ 500 mil = par de ingressos de cinema; R$ 1 milhão = ingresso da Imersão de Vendas do Airton Lavirri (Balneário Camboriú, 04 e 05/03/2027); R$ 2 milhões = ingresso e 2 noites de hospedagem.
- O prêmio é liberado quando a comissão da venda entra. Em 30/12/2026 o CRM não tinha nenhuma parcela recebida (`negocios_recebimentos`) nem repasse (`financeiro_repasses`), e essas tabelas só são lidas por admin e diretora. Por isso a tela mostra só "Conquistado, liberado quando a comissão entrar"; "Liberado" não existe.
- Uhome bateu R$ 20 milhões: Churrasco Uhome.
- Cada equipe pode ter prêmios próprios, criados pelo gerente.
- Cliente que compra: Kit Verão Uhome (uma bebida e dois copos personalizados).
- Toda semana: treinamento com uma construtora, quiz no final e prêmio para o vencedor, oferecido pela construtora (gerente, diretora ou admin escreve o prêmio).
- Toda sexta: picolé e energético. Cada venda: guarda-sol no mural, colar havaiano, chapéu e foto.

## Onde está cada coisa

- Código: só em `src/summer/` (regras em `src/summer/AGENTS.md`). Imagens pequenas em `public/summer/`; cards e sons são ponteiros `.asset.json` dentro de `src/summer/`.
- Datas, metas, degraus e a meta de cada equipe: `src/summer/config.ts`. A divisão por equipe (`META_EQUIPE`) é R$ 7 mi para cada uma (Bruno, Gabriel e Junior), decidida pelo Lucas em 30/12/2026, e fica só ali. A soma dá 21 mi e a meta da Uhome continua 20 mi.
- Prévia antes de 01/01: só admin, por aparelho, com `?summer=previa` (e `?summer=off` para desligar).
- Banco: `docs/campanhas/summer-2027-banco.sql` (aplicado como migration `campanha_summer_2027`) mais o ajuste de acessos `campanha_summer_2027_acessos_minimos` e a migration `campanha_summer_2027_inicio_01_01` (`docs/campanhas/summer-2027-inicio-01-01.sql`), que só troca o início de 04/01 para 01/01 em `rpc_placar_summer` e `summer_mural_vendas` (o arquivo `summer-2027-banco.sql` ficou como foi aplicado, com 04/01).
- Quiz: perguntas e gabarito ficam só no banco (`summer_quiz_perguntas`), nunca no site. Nota e tempo são calculados nas funções `summer_quiz_abrir` e `summer_quiz_enviar`. Gerente, diretora e admin respondem, mas ficam fora do ranking.
- Conferência do quiz e das permissões: `docs/summer-validacao.sql` (termina sempre desfazendo tudo).
- Conector de agentes (MCP): nada do Summer está na lista de consultas liberadas em `conector_pre_request`, então o token de leitura não alcança essas tabelas nem funções.

## Como remover depois de 28/02

1. Apagar `src/summer/` e `public/summer/`.
2. Tirar os imports de `@/summer/...` em: `App.tsx`, `AppLayout.tsx`, `layout/Sidebar.tsx`, `layout/mobile/MobileMaisMenu.tsx`, `config/pageRegistry.ts`, `ui/GreetingBar.tsx`, `pages/CorretorDashboard.tsx`, `pages/GerenteCockpit.tsx`, `pages/DiretoraDashboard.tsx`, `ceo/dashboard/DesktopHeader.tsx`, `auth/AuthBrandPanel.tsx`, `pages/PlacarDoDia.tsx`, `pages/Configuracoes.tsx`.
3. As tabelas `campanha_summer_metas`, `summer_quiz_*` e `summer_premios_equipe` e as funções `rpc_placar_summer`, `summer_mural_vendas` e `summer_quiz_*` podem ficar como histórico.
