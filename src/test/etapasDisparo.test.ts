import { describe, it, expect } from "vitest";
import { etapaPermiteDisparo } from "@/lib/etapasDisparo";
describe("disparo só até Aquecimento", () => {
  it("Aquecimento (3) permite", () => expect(etapaPermiteDisparo(3)).toBe(true));
  it("Novo Lead (0) permite", () => expect(etapaPermiteDisparo(0)).toBe(true));
  it("Visita (4) bloqueia", () => expect(etapaPermiteDisparo(4)).toBe(false));
  it("Ganho (9) bloqueia", () => expect(etapaPermiteDisparo(9)).toBe(false));
});
