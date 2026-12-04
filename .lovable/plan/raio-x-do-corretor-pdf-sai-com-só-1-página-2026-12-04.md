# Raio-X do Corretor: PDF sai com só 1 página

## O que está acontecendo
Na correção anterior, o botão passou a imprimir na própria página do CRM. O relatório fica dentro da área com rolagem do CRM, que tem altura fixa da tela. Por isso o navegador só imprime o que cabe na tela e o resto fica cortado.

## O que vou fazer
- Na hora de imprimir, colocar uma cópia do relatório direto na página, fora do menu, das abas e da área com rolagem, e imprimir só essa cópia.
- Assim o PDF sai com todas as páginas em A4, quebrando entre os blocos como antes.
- Depois de imprimir, a cópia é removida e a tela volta ao normal.
- Nenhum número, regra ou outra tela muda.

## Como vou conferir
Gerar o PDF no navegador de teste com um corretor de 60 dias e conferir que saem várias páginas sem cortes.

## Detalhes técnicos
- `src/pages/RaioXCorretorPage.tsx`: ao clicar, renderizar `RaioXCorretorView` via `createPortal` em `document.body` (div `.rx-print-root`), chamar `window.print()` depois de montar e desmontar no `afterprint`.
- CSS de impressão: `body.rx-imprimindo > *:not(.rx-print-root){display:none}`, sem `visibility`/`position:absolute`, para que a altura do conteúdo seja liberada.
