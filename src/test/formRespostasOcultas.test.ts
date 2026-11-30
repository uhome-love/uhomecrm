import { describe, it, expect } from "vitest";
import { ehPerguntaOculta, ocultarLinhasMessage } from "@/lib/formRespostasOcultas";

describe("respostas Message ocultas", () => {
  it("esconde a pergunta Message sem diferenciar maiúscula", () => {
    expect(ehPerguntaOculta("Message")).toBe(true);
    expect(ehPerguntaOculta("message")).toBe(true);
    expect(ehPerguntaOculta("Qual sua mensagem?")).toBe(false);
  });
  it("tira só a linha Message do histórico", () => {
    const t = "Respostas do formulário:\n• Message Lead Gerado do Formulário de Casa Tua Porto Alegre\n• Qual a renda? 5000";
    expect(ocultarLinhasMessage(t)).toBe("Respostas do formulário:\n• Qual a renda? 5000");
  });
});
