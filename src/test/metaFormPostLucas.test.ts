import { describe, expect, it } from "vitest";
import source from "../../supabase/functions/receive-meta-lead/index.ts?raw";
import {
  resolverAtribuicaoDireta,
  LUCAS_SARMENTO_AUTH_ID,
  BRUNO_SCHULER_AUTH_ID,
} from "../../supabase/functions/receive-meta-lead/atribuicaoDireta";

// Executa somente os trechos locais de normalização/mapa do receptor real.
// Não importa o servidor, não chama a função e não acessa nenhum lead.
const mapMatch = source.match(/const META_FORM_ID_MAP: Record<string, string> = (\{[\s\S]*?\n    \});/);
const resolutionMatch = source.match(/    if \(!formName && metaFormId\) \{[\s\S]*?\n    if \(formName && META_FORM_ID_MAP\[formName\]\) \{[\s\S]*?\n    \}/);
const normalizeMatch = source.match(/function normalizeTimelineText\(value: string \| null \| undefined\): string \{([\s\S]*?)\n\}/);
if (!mapMatch || !resolutionMatch || !normalizeMatch) {
  throw new Error("Trechos de resolução do receptor não encontrados");
}
const map: Record<string, string> = new Function(`return (${mapMatch[1]});`)();
const resolveIncoming: (formName: string, metaFormId: string, map: Record<string, string>) => string =
  new Function("formName", "metaFormId", "META_FORM_ID_MAP", `${resolutionMatch[0]}; return formName;`) as typeof resolveIncoming;
const normalize: (value: string) => string = new Function("value", normalizeMatch[1]) as typeof normalize;
const niloCampaign = "Nilo Square - Pronto para morar | Lead";

describe("Mapa Meta preserva atribuição exclusiva", () => {
  it("mapa do receptor aponta o novo ID para Nilo Square", () => {
    expect(map["2677259762695796"]).toBe("Nilo Square");
  });
  it("nome Post Lucas com novo ID continua direto para Lucas", () => {
    const form = resolveIncoming("Uhome - Nilo Square - Post Lucas", "2677259762695796", map);
    expect(resolverAtribuicaoDireta(form, niloCampaign, normalize)?.corretorId).toBe(LUCAS_SARMENTO_AUTH_ID);
  });
  it("formulário normal Nilo permanece sem atribuição direta", () => {
    const form = resolveIncoming("Uhome - Nilo Square - Pronto para morar", "", map);
    expect(resolverAtribuicaoDireta(form, niloCampaign, normalize)).toBeNull();
  });
  it("campanha Bruno permanece direta para Bruno", () => {
    const form = resolveIncoming("Formulário X", "", map);
    expect(resolverAtribuicaoDireta(form, "Uhome – Casa Menino Deus (CP)", normalize)?.corretorId).toBe(BRUNO_SCHULER_AUTH_ID);
  });
  it("somente ID resolve exibição sem inventar atribuição por ID", () => {
    const form = resolveIncoming("", "2677259762695796", map);
    expect(form).toBe("Nilo Square");
    expect(resolverAtribuicaoDireta(form, niloCampaign, normalize)).toBeNull();
  });
});