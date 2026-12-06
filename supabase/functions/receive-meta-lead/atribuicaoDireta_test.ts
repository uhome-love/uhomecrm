import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { resolverAtribuicaoDireta, LUCAS_SARMENTO_AUTH_ID, BRUNO_SCHULER_AUTH_ID } from "./atribuicaoDireta.ts";
// mesma normalização do index.ts
const norm = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const NILO_CAMP = "Nilo Square - Pronto para morar | Lead";

Deno.test("form Post Lucas → Lucas direto", () => {
  assertEquals(resolverAtribuicaoDireta("Uhome - Nilo Square - Post Lucas", NILO_CAMP, norm)?.corretorId, LUCAS_SARMENTO_AUTH_ID);
});
Deno.test("form normal do Nilo → sem atribuição direta", () => {
  assertEquals(resolverAtribuicaoDireta("Uhome - Nilo Square - Pronto para morar", NILO_CAMP, norm), null);
});
Deno.test("campanha do Bruno → Bruno direto", () => {
  assertEquals(resolverAtribuicaoDireta("Formulário X", "Uhome – Casa Menino Deus (CP)", norm)?.corretorId, BRUNO_SCHULER_AUTH_ID);
});
