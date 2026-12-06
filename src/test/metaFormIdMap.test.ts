import { describe, it, expect } from "vitest";
import { resolveFormName } from "@/lib/metaFormIdMap";

describe("resolveFormName - formulários Natal duplicados", () => {
  it("Orygem", () => expect(resolveFormName("1146266581517886")).toBe("Orygem"));
  it("Casa Tua", () => expect(resolveFormName("1329719442617669")).toBe("Casa Tua"));
  it("Nilo Square Post Lucas", () => expect(resolveFormName("2677259762695796")).toBe("Nilo Square"));
  it("ID desconhecido", () => expect(resolveFormName("9999999999999")).toBe("Formulário Meta"));
});
