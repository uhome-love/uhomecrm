// Regras de atribuição direta (sem roleta) por campanha/formulário exclusivo.
export const BRUNO_SCHULER_AUTH_ID = "fb61ecda-5c4b-49d7-bda7-ccf9b589da07";
export const LUCAS_SARMENTO_AUTH_ID = "0de4a362-5349-4d68-a4ef-c08da5838fa0";
const CAMPANHA_DIRETA_BRUNO_CANON = "uhome casa menino deus cp";
const FORM_DIRETO_LUCAS_CANON = "uhome nilo square post lucas";

export type AtribuicaoDireta = { corretorId: string; nome: string; gerenteProprio: boolean; fallbackLabel: string } | null;

export function resolverAtribuicaoDireta(
  formName: string | null | undefined,
  campaignName: string | null | undefined,
  normalize: (s: string) => string,
): AtribuicaoDireta {
  const canon = (s: string | null | undefined) => normalize((s || "").replace(/[^0-9a-zA-ZÀ-ÿ]+/g, " "));
  if (canon(formName) === CAMPANHA_DIRETA_BRUNO_CANON || canon(campaignName) === CAMPANHA_DIRETA_BRUNO_CANON) {
    return { corretorId: BRUNO_SCHULER_AUTH_ID, nome: "Bruno Schuler", gerenteProprio: false, fallbackLabel: "Casa Menino Deus" };
  }
  if (canon(formName) === FORM_DIRETO_LUCAS_CANON) {
    return { corretorId: LUCAS_SARMENTO_AUTH_ID, nome: "Lucas Sarmento", gerenteProprio: true, fallbackLabel: "Nilo Square" };
  }
  return null;
}
