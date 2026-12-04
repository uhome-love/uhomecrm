// Classifica a resposta ao disparo de reengajamento (botão ou texto).
// "Não" sempre é checado primeiro: "Nao quero, obrigado" contém "quero" mas é NÃO.
export function classificarRespostaReengajamento(
  buttonId: string,
  buttonTitle: string,
  mensagemTexto: string,
): "sim" | "nao" | null {
  const norm = (s: string) =>
    (s || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  const id = norm(buttonId);
  const title = norm(buttonTitle);
  if (id || title) {
    if (/^nao\b/.test(title) || /^(nao|no)\b/.test(id) || /(^|[_\-\s])(nao|no)([_\-\s]|$)/.test(id)) return "nao";
    if (/^sim\b/.test(title) || /^quero\b/.test(title) || /(^|[_\-\s])(sim|yes)([_\-\s]|$)/.test(id) || /^(sim|yes)/.test(id)) return "sim";
    return null;
  }
  const t = norm(mensagemTexto);
  if (!t) return null;
  if (/^(nao|n\.?$|ja\s*comprei|stop|cancela|para)/.test(t) && t.length < 60) return "nao";
  if (/^(sim|quero|claro|👍|✅|🙏|s)\b/u.test(t) || /^(👍|✅|🙏)/u.test(t)) return "sim";
  return null;
}
