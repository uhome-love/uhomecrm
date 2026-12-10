# Lista do "+ Empreendimento" não rola no Foco Corretores

## O que acontece
O View 360 está cadastrado e ativo (MGF, S4 - MCMV). Na lista do "+ Empreendimento" ele aparece quando você busca por ele. Sem busca, a lista mostra só os primeiros nomes em ordem alfabética, até o Nilo Square, e não deixa rolar. Por isso ficam escondidos o View 360, o Open Bosque, o Open Arvoredo e os outros que vêm depois na ordem alfabética.

## O que muda
- A lista passa a rolar dentro do mesmo espaço, e todos os empreendimentos ativos ficam acessíveis sem precisar buscar.
- A busca, a seleção, os selos de segmento e o botão Limpar continuam iguais.
- Os dados e as regras de alocação não mudam, e não há mudança no banco.

## Validação
- Abrir o Foco Corretores, abrir o "+ Empreendimento" sem digitar nada e rolar até o View 360, no computador e no celular (390px).
- Não salvar nenhuma alocação durante o teste.

## Detalhes técnicos
- Arquivo: `src/components/foco/EmpreendimentoMultiSelect.tsx`.
- O `ScrollArea` do Radix só com `max-h-72` não rola, porque o viewport fica com `h-full` sem uma altura fixa.
- A correção troca o `ScrollArea` por `<div className="max-h-72 overflow-y-auto">`, ou faz o viewport rolar com `max-h`.
