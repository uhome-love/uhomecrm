# Cadastrar 2 novos formulários Meta (só exibição)

## O que muda
1. `src/lib/metaFormIdMap.ts` — 2 linhas novas no `META_FORM_ID_MAP`, junto aos outros IDs:
   - `"1146266581517886": "Orygem",`
   - `"1329719442617669": "Casa Tua",`
2. `supabase/functions/receive-meta-lead/index.ts` — as mesmas 2 linhas no `META_FORM_ID_MAP` interno (perto da linha 398), e depois publicar só essa função.

Nenhum outro arquivo, tela, regra, Roleta, banco ou migration.

## Ponto de atenção (sem mudar nada)
No webhook, esse mapa define o texto gravado no campo "formulário" do lead. Hoje os leads dos formulários antigos chegam com o número (ex.: 3630164187160437), e o produto é reconhecido pelo nome da campanha (conferido: os leads dos últimos 3 dias desses formulários têm produto Orygem e Casa Tua). Com a mudança, os leads novos vão gravar "Orygem"/"Casa Tua" no formulário em vez do número. O produto deve continuar vindo da campanha, mas confiro isso antes de publicar a função.

## Como validar sem lead real
- Teste automático novo em `src/test/`: `resolveFormName("1146266581517886")` = "Orygem" e `resolveFormName("1329719442617669")` = "Casa Tua"; um ID desconhecido continua "Formulário Meta".
- Build sem erros.
- Só leitura no banco: simular o recálculo de produto com campanha "Orygem - Natal | VM" + formulário "Orygem", e campanha "Casa Tua Porto Alegre — Natal" + formulário "Casa Tua", e conferir que dá o mesmo produto de hoje. Nada é gravado.
- Depois de publicar: esperar o próximo lead real chegar por esses formulários e conferir no banco que ele aparece com o nome e o produto certos. Sem criar nem mexer em lead.
