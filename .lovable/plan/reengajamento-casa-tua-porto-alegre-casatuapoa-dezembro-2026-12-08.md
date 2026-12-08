# Reengajamento Casa Tua Porto Alegre (casatuapoa_dezembro)

## Situação atual
- O modelo `casatuapoa_dezembro` está aprovado no Meta, em pt_BR.
- A arte "Últimas Casas Promocionais" aparece sozinha quando se escolhe o modelo.
- Quem responde SIM fica marcado como Casa Tua Porto Alegre. "Nao, obrigado" conta como NÃO.
- O botão Disparar no celular foi colocado acima do menu inferior.

## Próximos passos
1. Publicar o app para que a correção do botão chegue ao celular.
2. Conferir no celular (390px) que a barra "Elegíveis + Disparar" aparece e responde ao toque.
3. Opcional: fazer um disparo de teste só para o número do Lucas e conferir a imagem, os botões e para onde vai a resposta SIM.

## Detalhes técnicos
- A barra fixa do celular em `DisparoCustomizadoCard.tsx` usa `bottom-[calc(4rem+var(--sab))]` abaixo de md e `bottom-0` em md–lg, com z-50.
- Nenhuma regra de público, roteamento ou Fila CEO foi alterada.
