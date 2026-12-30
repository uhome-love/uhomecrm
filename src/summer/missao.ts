import { DEGRAUS, SUMMER_FIM, TICKET_MEDIO, VISITAS_POR_VENDA, META_VGV_MINIMA } from "./config";

/** "R$ 1,5 mi" / "R$ 620 mil". */
export const brlCurto = (v: number) =>
  v >= 1_000_000
    ? `R$ ${(v / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`
    : v >= 1_000
      ? `R$ ${Math.round(v / 1_000)} mil`
      : `R$ ${Math.round(v)}`;

/** "7,5" para "de 7,5" no placar. */
export const miCurto = (v: number) => (v / 1_000_000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const metaValida = (v: number) => Number.isFinite(v) && v >= META_VGV_MINIMA;

export const pctDe = (valor: number, meta: number) => (meta > 0 ? Math.max(0, Math.min(100, (valor / meta) * 100)) : 0);

/** Visitas realizadas necessárias para um VGV, pela média da Uhome. */
export const visitasParaVgv = (vgv: number) => Math.max(0, Math.ceil((vgv / TICKET_MEDIO) * VISITAS_POR_VENDA));

function diasEntre(a: string, b: string) {
  return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86_400_000);
}

/** Ritmo até 28/02: visitas que faltam e por semana. */
export function ritmo(metaVgv: number, vgvAssinado: number, hoje: string) {
  const faltamVgv = Math.max(0, metaVgv - vgvAssinado);
  const visitas = visitasParaVgv(faltamVgv);
  const semanas = Math.max(1, Math.ceil((diasEntre(hoje, SUMMER_FIM) + 1) / 7));
  return { faltamVgv, visitas, porSemana: Math.ceil(visitas / semanas), semanas };
}

/** Segunda-feira da semana (YYYY-MM-DD). */
export function segundaDaSemana(hoje: string) {
  const d = new Date(hoje + "T12:00:00Z");
  const dow = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() - (dow - 1));
  return d.toISOString().slice(0, 10);
}

/** Degraus já conquistados e o próximo (com quanto falta). */
export function degraus(vgv: number) {
  const lista = DEGRAUS.map((d) => ({ ...d, conquistado: vgv >= d.vgv }));
  const proximo = lista.find((d) => !d.conquistado) ?? null;
  return { lista, proximo, falta: proximo ? proximo.vgv - vgv : 0 };
}

export const nomeCurto = (n: string | null | undefined) => {
  const p = (n ?? "").trim().split(/\s+/).filter(Boolean);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0] || "—";
};

export const iniciais = (n: string | null | undefined) => {
  const p = (n ?? "").trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase() || "☀";
};
