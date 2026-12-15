/** Regras de apresentação da agenda da Sala de Reunião. */
export const HORARIOS_SALA = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00",
];

export const STATUS_RESERVA = [
  { value: "agendada", label: "Agendada", classe: "border-blue-300 text-blue-700 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800", cartao: "border-primary/25 bg-primary/5" },
  { value: "aconteceu", label: "Aconteceu", classe: "border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800", cartao: "border-emerald-300/60 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800" },
  { value: "nao_aconteceu", label: "Não aconteceu", classe: "border-red-300 text-red-700 bg-red-50 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800", cartao: "border-red-300/60 bg-red-50 dark:bg-red-950/30 dark:border-red-800" },
  { value: "cancelada", label: "Cancelada", classe: "border-border text-muted-foreground bg-muted", cartao: "border-border bg-muted/40" },
] as const;

export type StatusReserva = (typeof STATUS_RESERVA)[number]["value"];

export const statusInfo = (s: string) => STATUS_RESERVA.find((x) => x.value === s) ?? STATUS_RESERVA[0];

/** O banco devolve "09:00:00"; a tela trabalha sempre com "09:00". */
export const horaCurta = (h: string | null | undefined) => (h ?? "").slice(0, 5);

export interface ReservaHorario {
  id: string;
  hora_inicio: string;
  hora_fim: string;
  status: string;
}

/** Reserva que ocupa o horário (canceladas liberam a sala). */
export function reservaNoHorario<R extends ReservaHorario>(reservas: R[], hora: string): R | undefined {
  return reservas.find(
    (r) => r.status !== "cancelada" && horaCurta(r.hora_inicio) <= hora && horaCurta(r.hora_fim) > hora,
  );
}

export function temConflito(
  reservas: ReservaHorario[],
  inicio: string,
  fim: string,
  ignorarId?: string,
): boolean {
  return reservas.some(
    (r) =>
      r.id !== ignorarId &&
      r.status !== "cancelada" &&
      horaCurta(r.hora_inicio) < fim &&
      horaCurta(r.hora_fim) > inicio,
  );
}

const paraData = (s: string) => {
  const [a, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d, 12));
};
const paraTexto = (d: Date) => d.toISOString().slice(0, 10);

export function somarDias(data: string, dias: number): string {
  const d = paraData(data);
  d.setUTCDate(d.getUTCDate() + dias);
  return paraTexto(d);
}

/** Segunda a sexta da semana da data informada (sábado e domingo caem na mesma semana). */
export function semanaDe(data: string): string[] {
  const dia = paraData(data).getUTCDay(); // 0 = domingo
  const segunda = somarDias(data, dia === 0 ? -6 : 1 - dia);
  return Array.from({ length: 5 }, (_, i) => somarDias(segunda, i));
}

/** Hora seguinte na grade, para sugerir o fim de uma reserva nova. */
export function proximaHora(hora: string, passos = 2): string {
  const i = HORARIOS_SALA.indexOf(hora);
  if (i < 0) return hora;
  return HORARIOS_SALA[Math.min(i + passos, HORARIOS_SALA.length - 1)];
}
