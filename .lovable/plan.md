# Reengajamento — modelo Lake Baikal (lakebaikal_20offnatal)

Mesmo funcionamento do modelo do Open (opendezembro_visita), agora para o Lake Baikal.

## O que já funciona (conferido)
- O nome `lakebaikal_20offnatal` já é reconhecido como **Lake Baikal** nos três "espelhos" (tela, webhook do WhatsApp e banco). Não precisa cadastrar regra de nome nova.
- O produto Lake Baikal existe e está ativo no CRM.
- O SIM de lead estagnado/descartado já vai para a Fila CEO sem avisar o dono antigo (regra feita no modelo do Open, vale para todos os modelos).

## O que está errado hoje e será corrigido
1. **Produto errado no lead do Pipeline**: quando o cliente responde SIM, o Lake hoje mantém o produto antigo do lead (ex.: se era Casa Tua, continua Casa Tua). Vai passar a gravar **Lake Baikal** como produto do novo interesse, igual ao Open.
2. **Lead da Oferta Ativa que já tem dono**: hoje existe uma exceção só do Lake que manda esse lead para a Fila CEO mesmo tendo corretor ativo. Vai ser removida: se já é de um corretor ativo, fica com ele e ele recebe o aviso na tela para ligar na hora.
3. **Imagem do modelo**: subir a imagem "Oferta Golden Lake 20% de desconto" e ligar ao modelo, para entrar sozinha no cabeçalho do disparo.

## Regras finais ao responder "Sim, quero saber mais e conhecer"
- Lead ativo com corretor → fica com o corretor + aviso na tela para contato imediato.
- Lead estagnado, descartado ou inativado → Novo Lead na Fila CEO com produto Lake Baikal; dono antigo não é avisado.
- Lead só da Base de Leads, sem ninguém → Fila CEO com produto Lake Baikal.
- Histórico do lead recebe o disparo e a resposta.
- "Não quero, obrigado" → segue a regra atual (inativa / sai da lista).
- Pipeline ativo: só Aquecimento para trás recebe (regra já no ar).

## Validação
- Provas no banco com transação desfeita para os 3 caminhos (Pipeline, Base, Oferta Ativa) e os 3 casos (com dono, estagnado, sem dono), conferindo produto Lake Baikal e Fila CEO.
- Abrir o disparador e ver o modelo com a imagem (computador e celular 390px).
- Teste unitário do nome do modelo → Lake Baikal.
- Não testo com envio real; sugiro disparar para 1–2 contatos de teste antes do envio em massa.

## Depende de você
- Modelo aprovado no Meta (ainda estava em edição no print).
- Publicar o app depois, para a imagem aparecer no disparador.

## Detalhes técnicos
- Uma migration (máx 2/dia respeitado) com o mesmo padrão de patch via `pg_get_functiondef` da 0126:
  - `reativar_lead_para_fila_ceo`: ramo `v_is_lake` → `v_empreend := 'Lake Baikal'`, `v_foco_label := 'Lake Baikal'` (canônico 8654bd9d), e `campanha` junto (regra do trigger de canônico).
  - `reativar_oferta_ativa_para_fila_ceo`: remover `AND NOT v_is_lake`.
  - `reativar_base_lead_para_fila_ceo`: já grava Lake Baikal; só conferir canônico.
- Upload em `campaign-images/reengajamento/lakebaikal-20offnatal.png` e entrada `lakebaikal_20offnatal` em `TEMPLATE_HEADER_IMAGES` (`DisparoCustomizadoCard.tsx`).
- Teste em `src/test/reengajamentoEmpreendimento.test.ts`.
