import { describe, it, expect } from "vitest";
import { empreendimentoFromTemplate } from "@/lib/reengajamentoEmpreendimento";

describe("produto do modelo de reengajamento", () => {
  it("opendezembro_visita é Open Arvoredo", () => {
    expect(empreendimentoFromTemplate("opendezembro_visita")).toBe("Open Arvoredo");
  });
  it("lakebaikal_20offnatal é Lake Baikal", () => {
    expect(empreendimentoFromTemplate("lakebaikal_20offnatal")).toBe("Lake Baikal");
  });
  it("view360_novidade é View 360", () => {
    expect(empreendimentoFromTemplate("view360_novidade")).toBe("View 360");
  });
});
