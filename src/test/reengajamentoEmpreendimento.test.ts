import { describe, it, expect } from "vitest";
import { empreendimentoFromTemplate } from "@/lib/reengajamentoEmpreendimento";

describe("produto do modelo de reengajamento", () => {
  it("opendezembro_visita é Open Arvoredo", () => {
    expect(empreendimentoFromTemplate("opendezembro_visita")).toBe("Open Arvoredo");
  });
});
