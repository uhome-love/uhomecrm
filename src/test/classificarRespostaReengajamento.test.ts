import { describe, it, expect } from "vitest";
import { classificarRespostaReengajamento as c } from "../../supabase/functions/_shared/classificarRespostaReengajamento";

describe("classificação de resposta do reengajamento", () => {
  it.each(["Nao quero, obrigado", "Não quero, obrigado", "Nao tenho interesse", "Nao, obrigado"])("botão '%s' é NÃO", (t) =>
    expect(c("btn", t, t)).toBe("nao"));
  it.each(["Sim, quero saber mais e conhecer", "Sim, quero conhecer os decorados!", "Sim, quero conhecer os decorados", "Sim, quero informaçoes"])("botão '%s' é SIM", (t) =>
    expect(c("btn", t, t)).toBe("sim"));
  it("texto livre", () => {
    expect(c("", "", "não quero")).toBe("nao");
    expect(c("", "", "sim")).toBe("sim");
  });
});
