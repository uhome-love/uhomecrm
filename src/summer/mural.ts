/** Lugares na areia: 36 de início; passou de 36, abre mais uma fileira de 12 por vez. */
export function lugaresNoMural(vendas: number): number {
  return vendas <= 36 ? 36 : Math.ceil(vendas / 12) * 12;
}

/** Vendas novas desde a última visita, para comemorar. Primeira vez: só marca como vistas (sem enxurrada). */
export function vendasNovas(ids: string[], vistas: string[] | null): { novas: string[]; vistas: string[] } {
  if (vistas === null) return { novas: [], vistas: ids };
  const set = new Set(vistas);
  const novas = ids.filter((id) => !set.has(id));
  return { novas, vistas: [...vistas, ...novas].slice(-600) };
}

/** Semana da campanha (1 a 8) para uma data BRT. A semana 1 é 04 a 10/01; os dias 01, 02 e 03/01 contam como semana 1. */
export function semanaDaCampanha(hoje: string, inicio = "2027-01-04"): number {
  const dias = Math.round((Date.parse(hoje + "T12:00:00Z") - Date.parse(inicio + "T12:00:00Z")) / 86_400_000);
  return Math.max(1, Math.min(8, Math.floor(dias / 7) + 1));
}

/** "1min08" a partir de milissegundos. */
export function tempoCurto(ms: number | null | undefined): string {
  const s = Math.max(0, Math.round((ms ?? 0) / 1000));
  return `${Math.floor(s / 60)}min${String(s % 60).padStart(2, "0")}`;
}
