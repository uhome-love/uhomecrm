import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { parseFormRespostas } from "./formRespostas.ts";

Deno.test("pergunta citando WhatsApp aparece; contato e nome completo ficam fora", () => {
  const r = parseFormRespostas({
    field_data: [
      { name: "tens_um_imóvel_para_colocar_no_negócio?", values: ["sim,_um_apartamento"] },
      { name: "qual_o_melhor_horário_para_contato_por_whatsapp?", values: ["durante_a_semana"] },
      { name: "email", values: ["a@b.com"] },
      { name: "nome_completo", values: ["Fulana"] },
      { name: "phone_number", values: ["p:+5551999999999"] },
    ],
  });
  assertEquals(r.map((x) => x.resposta), ["sim,_um_apartamento", "durante_a_semana"]);
});
