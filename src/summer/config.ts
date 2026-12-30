// Campanha Summer Uhome 2027: tudo do Summer fica em src/summer/.
// Para remover depois: apagar src/summer/, public/summer/ e os imports que apontam para cá.
import { todayBRT } from "@/lib/brtTime";

/** A contagem começa em 01/01/2027 (decisão do Lucas em 30/12/2026). As semanas da campanha continuam começando em 04/01. */
export const SUMMER_INICIO = "2027-01-01";
/** Volta ao presencial: o aviso de sexta só aparece a partir daqui (01/01 é sexta e feriado). */
export const SUMMER_PRESENCIAL = "2027-01-04";
export const SUMMER_FIM = "2027-02-28";

export const META_UHOME = 20_000_000;
export const TICKET_MEDIO = 559_000;
export const VISITAS_POR_VENDA = 16.6;
export const META_VISITAS_PADRAO = 3;
export const META_VGV_MINIMA = 1_000_000;

/** Prêmios do corretor por VGV assinado na campanha (decididos em 30/12/2026). */
export const DEGRAUS = [
  { vgv: 500_000, curto: "Par de cinema", premio: "Um par de ingressos de cinema", emoji: "🎬" },
  { vgv: 1_000_000, curto: "Ingresso da Imersão", premio: "Ingresso da Imersão de Vendas do Airton Lavirri (Balneário Camboriú, 04 e 05/03/2027)", emoji: "🎟️" },
  { vgv: 2_000_000, curto: "Ingresso + 2 noites", premio: "Ingresso da Imersão e 2 noites de hospedagem", emoji: "🏨" },
] as const;

/** Hoje não há dado confiável de comissão recebida no CRM; por isso só existe este estado. */
export const TEXTO_CONQUISTADO = "Conquistado, liberado quando a comissão entrar";

export type CorEquipe = "azul" | "amarelo" | "verde";
/**
 * Meta por equipe, pela conta (user_id) do gerente. LUGAR ÚNICO para trocar.
 * Decisão do Lucas em 30/12/2026: R$ 7 mi para cada equipe. A soma (21 mi) passa de propósito da META_UHOME (20 mi).
 */
export const META_EQUIPE: Record<string, { nome: string; meta: number; cor: CorEquipe }> = {
  "fb61ecda-5c4b-49d7-bda7-ccf9b589da07": { nome: "Bruno", meta: 7_000_000, cor: "azul" },
  "b3a1c3a4-f109-40ae-b5d4-15eff3a541ab": { nome: "Gabriel", meta: 7_000_000, cor: "amarelo" },
  "7a270cc1-a457-4a02-8a62-462ba5a98937": { nome: "Junior", meta: 7_000_000, cor: "verde" },
};
export const COR_HEX: Record<CorEquipe, string> = { azul: "#4969FF", amarelo: "#FFC23D", verde: "#12B5A6" };
export const guardaSol = (cor: CorEquipe = "azul") => `/summer/guarda_sol_${cor}.svg`;
export const corDaEquipe = (gerenteId?: string | null): CorEquipe => (gerenteId && META_EQUIPE[gerenteId]?.cor) || "azul";

// ── Período e prévia ────────────────────────────────────────────────────────
const CHAVE_PREVIA = "uhome_summer_previa";
export const EVENTO_SUMMER = "summer-mudou";

export const noPeriodo = (hoje: string = todayBRT()): boolean => hoje >= SUMMER_INICIO && hoje <= SUMMER_FIM;

/** Prévia ligada neste aparelho (só o admin consegue ligar; ver PreviaSummer). */
export function previaLigada(): boolean {
  try {
    return localStorage.getItem(CHAVE_PREVIA) === "on";
  } catch {
    return false;
  }
}

export function setPrevia(ligada: boolean) {
  try {
    if (ligada) localStorage.setItem(CHAVE_PREVIA, "on");
    else localStorage.removeItem(CHAVE_PREVIA);
  } catch {
    /* sem localStorage: ignora */
  }
  window.dispatchEvent(new Event(EVENTO_SUMMER));
}

/** Summer ativo: de 01/01 a 28/02/2027 (BRT). Antes de 01/01, só com a prévia do admin neste aparelho. */
export const isSummer = (hoje: string = todayBRT()): boolean =>
  noPeriodo(hoje) || (hoje < SUMMER_INICIO && previaLigada());

/** Fim do intervalo de consulta: nunca passa de 28/02 e nunca fica antes de 01/01. */
export const fimConsulta = (hoje: string = todayBRT()): string =>
  hoje > SUMMER_FIM ? SUMMER_FIM : hoje < SUMMER_INICIO ? SUMMER_INICIO : hoje;

const utc = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
/** Dias corridos de hoje (BRT) até 28/02; nunca negativo. */
export const diasAteFim = (hoje: string = todayBRT()): number =>
  Math.max(0, Math.round((utc(SUMMER_FIM) - utc(hoje)) / 86_400_000));

/** Sexta-feira em BRT. */
export const ehSexta = (hoje: string = todayBRT()): boolean => new Date(hoje + "T12:00:00Z").getUTCDay() === 5;

/** Aviso de sexta (call com picolé e energético): só nas sextas de 04/01 a 28/02. */
export const avisoDeSexta = (hoje: string = todayBRT()): boolean =>
  ehSexta(hoje) && hoje >= SUMMER_PRESENCIAL && hoje <= SUMMER_FIM;

// ── Efeitos (por aparelho) ──────────────────────────────────────────────────
const CHAVE_EFEITOS = "uhome_summer_efeitos";

export function efeitosLigados(): boolean {
  try {
    return localStorage.getItem(CHAVE_EFEITOS) !== "off";
  } catch {
    return true;
  }
}

export function setEfeitos(ligado: boolean) {
  try {
    localStorage.setItem(CHAVE_EFEITOS, ligado ? "on" : "off");
  } catch {
    /* sem localStorage: ignora */
  }
  window.dispatchEvent(new Event(EVENTO_SUMMER));
}
