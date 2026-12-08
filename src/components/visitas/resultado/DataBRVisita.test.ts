import { expect, it } from "vitest";
import { dataBRParaISO } from "./DataBRVisita";
it("interpreta a data brasileira sem trocar dia e mês", () => {
  expect(dataBRParaISO("09/12/2026")).toBe("2026-12-09");
});
it("rejeita dia inexistente e data incompleta", () => {
  expect(dataBRParaISO("31/02/2026")).toBeNull();
  expect(dataBRParaISO("09/12/")).toBeNull();
});