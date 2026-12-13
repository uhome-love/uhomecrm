# Plano: três ajustes na ficha do lead do Meta (View 360)

Nada foi alterado. A entrada de leads continua igual até a aprovação.

## O que conferi antes de escrever
- Não achei nenhum lead no pipeline com campanha 120252897763610030 ou formulário 1191556166545047. Os leads "View 360" de 11/12 vieram do reengajamento. Primeiro passo do build: conferir no registro de entrada (ops) um lead real da campanha para confirmar os nomes técnicos de cidade e CEP que o Meta manda.
- O nome "Uhome - View 360 - Lançamento" sozinho não acha nenhum empreendimento oficial (consulta ao resolver devolveu vazio). Nos leads de View 360, o resultado com e sem esse nome é o mesmo: View 360.
- As regras de atribuição direta só comparam com "uhome casa menino deus cp" (Bruno) e "uhome nilo square post lucas" (Lucas Sarmento). O nome novo não aciona nenhuma.
- O meta-leads-backfill manda o nome real do formulário (form.name), não o número. O mapa por número não muda nada nele.

## Ajuste 1: nome do formulário
- `supabase/functions/receive-meta-lead/index.ts`, no META_FORM_ID_MAP depois de `"2677259762695796": "Nilo Square",`:
  antes: (sem a linha)
  depois: `"1191556166545047": "Uhome - View 360 - Lançamento",`
- `src/lib/metaFormIdMap.ts`, a mesma linha no bloco de números.
- Leads já gravados continuam com o número no banco. O mapa do app só melhora a exibição deles depois de publicar o app.

## Ajuste 2: Cidade e CEP
- Melhor lugar: **ao gravar**, em `_shared/formRespostas.ts`. Motivo: só nesse momento existe o nome técnico (city, zip_code). Depois disso o banco guarda só o rótulo já pronto ("City"). A ficha (LeadFormRespostas), a Fila CEO (FilaCeoDispatchModal) e o Histórico leem esse rótulo. Traduzir ao mostrar exigiria adivinhar pelo texto "City" nas três telas, e uma pergunta comum poderia ser trocada por engano.
- Mudança: um mapa pequeno por nome técnico EXATO, aplicado dentro de `push`, antes do `humanize`:
  - `city` → "Cidade"
  - `zip`, `zip_code`, `zipcode`, `post_code`, `postal_code` → "CEP"
  antes: `const label = ... humanize(pergunta)`
  depois: `const label = ROTULOS_PADRAO_META[pergunta.toLowerCase()] ?? humanize(pergunta)`
- No caminho nativo, se o Meta mandar um rótulo próprio diferente do nome, a regra atual de preferir o rótulo continua valendo.
- Perguntas como "Qual sua cidade?" ou "Tem CEP?" não mudam, porque não são nome exato.
- Registros antigos não mudam.
- Efeito colateral: `parseFormRespostas` também é usado por receive-landing-lead e receive-quiz-lead. Se algum formulário deles mandar um campo chamado exatamente city ou zip_code, ele também passa a aparecer como Cidade e CEP. Se o Lucas preferir que só o Meta mude, a tradução entra por uma opção usada só no receive-meta-lead.

## Ajuste 3: códigos do anúncio quando um lead antigo volta
Hoje, nos dois caminhos (telefone, perto da linha 710, e e-mail ou unicidade, perto da linha 1052):
- Empreendimento diferente: grava campanha, campanha_id, origem_detalhe, formulario e plataforma. Ficam os antigos em conjunto_anuncio, adset_id, ad_id, form_id e form_name.
- Mesmo empreendimento: buildNovoInteresseUpdate não grava nenhum campo de rastreio. Mas as linhas 728 e 729 (e 1070 e 1071) gravam anuncio e formulario de qualquer jeito. Resultado: campanha antiga com anúncio e formulário novos. Isso já mistura dois anúncios hoje.

Proposta: não mexer em buildNovoInteresseUpdate. Assim landing, imovelweb e rdstation ficam idênticos e não precisam de novo deploy. Toda a mudança fica no receive-meta-lead:
- Uma função nova e pequena, `blocoAnuncioMeta`, em `receive-meta-lead/blocoAnuncio.ts`. Ela devolve sempre os 9 campos juntos: campanha, campanha_id, conjunto_anuncio, adset_id, anuncio, ad_id, formulario, form_id, form_name. Campo que o novo cadastro não trouxe vai como vazio (null), para não sobrar código do anúncio velho.
- Regra: se o novo cadastro trouxe campanha (nome ou número), o bloco inteiro é trocado pelo anúncio novo, com o empreendimento mudando ou não. Se não trouxe campanha, nenhum dos 9 campos muda, e também deixamos de gravar anuncio e formulario soltos.
- Nos dois caminhos:
  antes: `if (adName) updatePayload.anuncio = adName; if (formName) updatePayload.formulario = formName;`
  depois: `Object.assign(updatePayload, blocoAnuncioMeta({ campaignName, campaignId, adsetName, adsetId, adName, adId, formName, metaFormId }));`
- Backfill sem adset_id e ad_id: com a regra acima, esses dois ficam vazios e não com o código velho. Recomendo também acrescentar `adset_id` e `ad_id` ao payload do meta-leads-backfill, porque ele já busca esses dados no Meta (linha 174). São 2 linhas e exigem deploy do backfill. Se o Lucas não quiser, fica só o vazio.
- Não mudam: created_at, meta_lead_id (segue a regra atual de só preencher se estiver vazio), corretor, etapa, Fila CEO, lead ativo que fica com o dono, origem_detalhe e plataforma.

## Triggers de pipeline_leads que reagem a esses campos
- `trg_pl_empreendimento_canonico` (campanha, conjunto_anuncio, anuncio, formulario): recalcula o empreendimento oficial. Ordem: campanha, conjunto, anúncio, formulário, empreendimento. Com a campanha nova, o resultado segue a campanha nova. No mesmo empreendimento o resultado não deve mudar. Os testes conferem isso.
- `a_resolve_empreendimento_canonico` (qualquer UPDATE): mesmo recálculo.
- `trg_auto_tag_campaign`: lê campanha e formulario e pode acrescentar uma etiqueta de campanha. View 360 não está na lista dele. Nada muda para o View 360.
- CAPI: `trg_pipeline_lead_capi` só dispara quando muda a etapa (stage_id). O de entrada (`_trg_pipeline_lead_capi_insert`) está desligado. O ajuste não mexe em etapa nem em meta_lead_id, então **nenhum evento é reenviado ou duplicado**. A reativação de descartado já existe hoje e não muda.
- `trg_reset_ciclo_reentrada`: depende de arquivado, etapa, reativado_em e reaproveitado_em. Não reage a esses campos.
- Relatório de mídia (`midia_funil`) lê ad_id: o lead que volta passa a contar no anúncio novo. É o comportamento esperado, mas muda números de relatórios a partir do deploy.

## Deploy e publicação
- Edge functions: `receive-meta-lead` (ajustes 1, 2 e 3). `receive-landing-lead` e `receive-quiz-lead` só se a tradução do ajuste 2 valer para todas. `meta-leads-backfill` só se aprovada a recomendação.
- Front: só o ajuste 1 do `metaFormIdMap.ts`, e serve apenas para leads antigos que gravaram o número. Os leads novos já chegam com o nome pela edge. Dá para não publicar agora.
- Se publicar, iriam junto as mudanças de tela ainda não publicadas, por exemplo os avisos da roleta em home office de 12/12 (RoletaStatusBar e RoletaCorretorView) e a correção de rolagem das listas. Não consigo confirmar daqui o que já foi publicado.

## Testes automáticos (Deno, sem gravar no banco)
1. `receive-meta-lead`: form_id 1191556166545047 vira "Uhome - View 360 - Lançamento". Não aciona atribuição direta.
2. `formRespostas_test.ts`: city vira "Cidade". zip_code, zip, post_code e postal_code viram "CEP".
3. "Qual sua cidade preferida?" e "CEP de entrega?" continuam iguais.
4. `blocoAnuncio_test.ts`: retorno com todos os códigos, com os 9 campos do anúncio novo.
5. Retorno sem adset_id e ad_id: os dois vão vazios, nunca com valor antigo.
6. Retorno pelo mesmo empreendimento: o bloco é trocado igual.
7. Retorno sem campanha: nenhum dos 9 campos é devolvido.
8. Os testes atuais de novoInteresseUpdate, telefone e atribuicaoDireta continuam passando sem mudança.
- Depois: simulação só de leitura no banco, com uma transação desfeita e um lead de teste, para conferir que o empreendimento oficial não muda no mesmo empreendimento. Se der diferente, não publico.

## Riscos e como voltar
- Uma linha do ajuste 3 errada pode quebrar o UPDATE do lead que volta. Fica protegido pelos testes e pela simulação. A gravação do lead novo não é tocada.
- Para voltar: publicar de novo a versão anterior do `receive-meta-lead` (git restore do arquivo e deploy). Não há migration, e os dados gravados só ficam mais corretos.

## Vale o risco?
- Ajuste 1: risco quase zero.
- Ajuste 2: baixo. Atenção só ao alcance nas outras entradas.
- Ajuste 3: é o único com risco real, porque mexe no caminho de quem volta. Mesmo assim vale, porque hoje a ficha já mistura dois anúncios. Sugiro construir e publicar o 3 separado, depois de 1 e 2.

## Outros pontos achados (fora do escopo)
- O backfill não manda adset_id e ad_id (ver recomendação acima).
- O receive-meta-lead grava anuncio e formulario mesmo quando o empreendimento não muda (resolvido pelo ajuste 3).
