import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isPhoneFieldName } from "./telefone.ts";

function normalizePhone(phone: string): string | null {
  const d = phone.replace(/\D/g, "");
  if (d.length < 10) return null;
  return d.startsWith("55") && d.length >= 12 ? d.slice(2) : d;
}
function pick(fields: { name: string; values: string[] }[]): string {
  let phone = "";
  for (const f of fields) {
    const v = f.values[0];
    if (!phone && isPhoneFieldName(f.name) && normalizePhone(v)) phone = v;
  }
  return phone;
}

Deno.test("pergunta com 'WhatsApp' não rouba o telefone", () => {
  const p = pick([
    { name: "prefere_contato_por_whatsapp_ou_ligação?", values: ["durante_a_semana"] },
    { name: "phone_number", values: ["p:+5551996872870"] },
  ]);
  assertEquals(normalizePhone(p), "51996872870");
});

Deno.test("formato p:+55 é aceito", () => {
  assertEquals(normalizePhone(pick([{ name: "phone_number", values: ["p:+5551996872870"] }])), "51996872870");
});
