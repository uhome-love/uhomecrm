# Esconder a resposta "Message" do formulário na tela do corretor

Só tela. Nada muda no banco, nos dados gravados, na entrada de leads do Meta, na Roleta, na distribuição, nos gatilhos ou no CAPI. Nenhuma migração.

## O que encontrei
- Quadro "Respostas do formulário" na ficha (`LeadFormRespostas.tsx`): já esconde a pergunta "Message" (qualquer maiúscula/minúscula) e respostas "Lead gerado do formulário…". Fica como está.
- **Histórico do lead** (`LeadHistoricoTab.tsx`): a atividade de entrada grava o texto "Respostas do formulário:" com a linha "• Message Lead Gerado do Formulário de …". Essa linha aparece hoje para o corretor (466 registros nos últimos 10 dias). É o vazamento principal.
- **Fila CEO – leads aguardando repasse** (`FilaCeoDispatchModal.tsx`, linha ~538): lista `form_respostas` filtrando só "temperatura"; "Message" passaria.
- Exportação: nenhuma exportação mostra `form_respostas`.

## Mudança
1. Novo arquivo `src/lib/formRespostasOcultas.ts`:
```ts
export const ehPerguntaOculta = (p?: string | null) => /^\s*message\s*$/i.test(p ?? "");
// Remove do texto do histórico as linhas "• Message …"
export function ocultarLinhasMessage(texto: string): string {
  return texto.split("\n").filter((l) => !/^\s*[•\-*]?\s*message\b/i.test(l)).join("\n");
}
```
2. `LeadHistoricoTab.tsx` (linhas ~889 e ~925): exibir `descricaoLegivel(ocultarLinhasMessage(...))` em vez de `descricaoLegivel(...)`.
3. `FilaCeoDispatchModal.tsx` (linha ~538): acrescentar `&& !ehPerguntaOculta(r.pergunta)` ao filtro.
4. `LeadFormRespostas.tsx`: sem mudança (já esconde).
5. Teste pequeno `src/test/formRespostasOcultas.test.ts`: "Message"/"message" somem; "Qual a renda…" e uma pergunta com "mensagem" no meio continuam.

## Como testar
- Rodar o teste acima.
- No preview, abrir um lead de teste com a linha "• Message …" no histórico: a linha some, as demais respostas continuam; no celular 390px também.
- Abrir a Fila CEO e conferir que nenhuma resposta "Message" aparece.
- Conferir no banco que `form_respostas` e `pipeline_atividades.descricao` continuam iguais.
