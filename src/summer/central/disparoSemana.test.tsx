import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { conteudo } from "./conteudo";

vi.mock("@/lib/brtTime", () => ({ todayBRT: () => "2027-01-20" })); // semana 3
const copiarTexto = vi.fn();
vi.mock("./compartilhar", () => ({ copiarTexto: (t: string) => copiarTexto(t), baixarCard: vi.fn(), mandarNoWhatsApp: vi.fn() }));

import { AbaMensagens } from "./AbasConteudo";

describe("Disparo da semana", () => {
  it("cada produto tem 8 mensagens, um disparo por semana na quinta às 10h, sem coquetel", () => {
    expect(conteudo.produtos).toHaveLength(8);
    for (const p of conteudo.produtos) {
      expect(p.disparos_semana).toHaveLength(8);
      expect(p.dia_do_disparo).toBe("Quinta, 10h");
    }
    expect(conteudo.semanas.every((s) => s.treino_parceiro && s.treino_produto)).toBe(true);
    expect(conteudo.sexta.startsWith("Sexta do call: todo mundo ligando junto, com picolé e energético.")).toBe(true);
    expect(JSON.stringify(conteudo).toLowerCase()).not.toContain("coquetel");
    expect(conteudo.semanas[6].tema).toBe("Semana do Orygem");
  });

  it("abre na semana atual (BRT), troca a semana e só copia", () => {
    render(<AbaMensagens />);
    const p = conteudo.produtos[0];
    expect(screen.getByRole("tab", { name: "Semana 3 · atual" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(p.disparos_semana[2], { normalizer: (t) => t })).toBeInTheDocument();
    expect(screen.getByText(/Um disparo por semana, toda quinta às 10h\. Cada cliente recebe só a mensagem do produto que ele procurou\. Nada é enviado automaticamente\./)).toBeInTheDocument();
    expect(screen.queryByText(/Dia do disparo/)).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "Semana 1" }));
    expect(screen.getByText(p.disparos_semana[0], { normalizer: (t) => t })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: `Copiar disparo da semana 1: ${p.nome}` }));
    expect(copiarTexto).toHaveBeenCalledWith(p.disparos_semana[0]);
  });
});
