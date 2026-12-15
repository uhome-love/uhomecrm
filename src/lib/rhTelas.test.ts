import { describe, it, expect } from "vitest";
import { montarPastas, abaDaPessoa, type Colaborador } from "./rhConversas";
import { horaCurta, reservaNoHorario, temConflito, semanaDe } from "./salaReuniao";

const pessoas: Colaborador[] = [
  { id: "c1", nome: "Ana", ativo: true, grupo: "corretor", equipe: "Junior" },
  { id: "c2", nome: "Bia", ativo: true, grupo: "corretor", equipe: null },
  { id: "g1", nome: "Caio", ativo: true, grupo: "gerente", equipe: null },
  { id: "x1", nome: "Davi", ativo: false, grupo: "corretor", equipe: null },
  { id: "x2", nome: "Eva", ativo: false, grupo: "corretor", equipe: null },
  { id: "o1", nome: "Fê", ativo: true, grupo: "outro", equipe: null },
];
const conversas = [
  { id: "1", colaborador_id: "c1", data_conversa: "2026-08-01", tipo: "pdi" },
  { id: "2", colaborador_id: "c1", data_conversa: "2026-09-28", tipo: "feedback" },
  { id: "3", colaborador_id: "x1", data_conversa: "2026-05-01", tipo: "desligamento" },
];

describe("Conversas 1:1 em pastas", () => {
  it("gerente e diretoria vão para a aba Gerentes, corretor para Corretores", () => {
    expect(abaDaPessoa(pessoas[2])).toBe("gerentes");
    expect(abaDaPessoa(pessoas[0])).toBe("corretores");
  });
  it("cada pessoa ativa tem pasta, com a conversa mais nova primeiro e quem não tem conversa aparece zerado", () => {
    const pastas = montarPastas(pessoas, conversas, { aba: "corretores", filtro: "ativos" });
    expect(pastas.map((p) => p.pessoa.nome)).toEqual(["Ana", "Bia"]);
    expect(pastas[0].ultima?.id).toBe("2");
    expect(pastas[1].conversas).toHaveLength(0);
  });
  it("quem saiu só aparece em Desligados e só se tiver histórico", () => {
    const pastas = montarPastas(pessoas, conversas, { aba: "corretores", filtro: "desligados" });
    expect(pastas.map((p) => p.pessoa.nome)).toEqual(["Davi"]);
  });
  it("aba Gerentes não mistura corretores", () => {
    const pastas = montarPastas(pessoas, conversas, { aba: "gerentes", filtro: "ativos" });
    expect(pastas.map((p) => p.pessoa.nome)).toEqual(["Caio"]);
  });
});

describe("Agenda da sala de reunião", () => {
  const reservas = [
    { id: "a", hora_inicio: "09:00:00", hora_fim: "10:00:00", status: "agendada" },
    { id: "b", hora_inicio: "14:00:00", hora_fim: "15:00:00", status: "cancelada" },
  ];
  it("horário vindo do banco com segundos aparece no slot certo", () => {
    expect(horaCurta("09:00:00")).toBe("09:00");
    expect(reservaNoHorario(reservas, "09:00")?.id).toBe("a");
    expect(reservaNoHorario(reservas, "09:30")?.id).toBe("a");
    expect(reservaNoHorario(reservas, "10:00")).toBeUndefined();
  });
  it("reserva cancelada libera o horário", () => {
    expect(reservaNoHorario(reservas, "14:00")).toBeUndefined();
    expect(temConflito(reservas, "14:00", "15:00")).toBe(false);
  });
  it("sobreposição é conflito, exceto com a própria reserva em edição", () => {
    expect(temConflito(reservas, "09:30", "10:30")).toBe(true);
    expect(temConflito(reservas, "09:30", "10:30", "a")).toBe(false);
    expect(temConflito(reservas, "10:00", "11:00")).toBe(false);
  });
  it("semana vai de segunda a sexta", () => {
    expect(semanaDe("2026-12-15")).toEqual(["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"]);
    expect(semanaDe("2026-12-20")[0]).toBe("2026-12-14");
  });
});
