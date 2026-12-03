# Corrigir aviso "Lead seu demonstrou interesse" que não fecha

## O que foi confirmado
- O aviso é a janela de reengajamento que aparece para o corretor quando um lead dele responde SIM.
- A permissão para marcar o aviso como lido existe e funciona: vários corretores já conseguiram fechar (5 avisos de hoje estão como lidos).
- Na foto, o aviso aparece "apagado", por baixo do painel de Notificações aberto atrás. Ou seja, outra camada da tela fica por cima e engole os cliques no X e nos botões.
- Hoje, se a gravação de "lido" falhar, o aviso volta sem nenhuma mensagem, parecendo travado.

## O que muda (só a janela do aviso; nenhuma regra de lead ou distribuição)
1. O aviso passa a ficar sempre por cima de qualquer painel (Notificações, sino, gavetas), então o X, Ligar, WhatsApp e Ver lead sempre respondem ao clique.
2. Ao abrir o aviso, o painel de Notificações que estiver aberto é fechado.
3. Fechar pelo X some na hora da tela, mesmo que a internet esteja lenta; a marcação de lido é feita em seguida. Se falhar, aparece "Não foi possível marcar como lido, tente de novo" em vez de reabrir sem explicação.
4. Mantém o comportamento atual: Esc e clique fora continuam não fechando (o corretor precisa escolher uma ação ou o X).

## Validação
- Lead de teste com aviso criado para um corretor de teste; abrir com o painel de Notificações aberto e conferir que X e os 3 botões fecham, no computador e no celular (390px). Aviso de teste apagado depois.

## Detalhes técnicos
- `src/components/reengajamento/ReengajamentoInteresseBloqueio.tsx`: z-index do overlay/conteúdo acima dos popovers/sheets (ex.: z-[200]); `modal` com fechamento otimista (estado local `ocultos` com ids dispensados, filtrado antes de `avisos[0]`); checar `error` do update e mostrar toast; disparar evento para fechar o popover do sino ao montar.
- Nenhuma migration.
