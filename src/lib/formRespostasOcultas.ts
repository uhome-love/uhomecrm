/** Perguntas internas de formulário que nunca aparecem para o corretor. */
export const ehPerguntaOculta = (p?: string | null): boolean => /^\s*message\s*$/i.test(p ?? "");

/** Remove do texto do histórico as linhas "• Message …" (só exibição). */
export function ocultarLinhasMessage(texto: string): string {
  return texto
    .split("\n")
    .filter((l) => !/^\s*[•\-*]?\s*message\b/i.test(l))
    .join("\n");
}
