import { afterEach, describe, expect, it } from "vitest";
import { DEGRAUS, META_EQUIPE, META_UHOME, avisoDeSexta, diasAteFim, ehSexta, fimConsulta, isSummer, noPeriodo, setPrevia } from "./config";
import { degraus, pctDe } from "./missao";
import { lugaresNoMural, semanaDaCampanha, tempoCurto, vendasNovas } from "./mural";

afterEach(() => setPrevia(false));

describe("período do Summer (BRT)", () => {
  it("vale de 01/01/2027 a 28/02/2027 e em nenhum outro dia", () => {
    expect(isSummer("2026-12-31")).toBe(false);
    expect(isSummer("2027-01-01")).toBe(true);
    expect(isSummer("2027-01-04")).toBe(true);
    expect(isSummer("2027-02-28")).toBe(true);
    expect(isSummer("2027-03-01")).toBe(false);
    expect(noPeriodo("2026-12-31")).toBe(false);
  });
  it("a prévia do aparelho liga só antes de 01/01 e nunca depois de 28/02", () => {
    setPrevia(true);
    expect(isSummer("2026-12-30")).toBe(true);
    expect(isSummer("2027-03-01")).toBe(false);
    setPrevia(false);
    expect(isSummer("2026-12-30")).toBe(false);
  });
  it("conta os dias até 28/02 e reconhece a sexta", () => {
    expect(diasAteFim("2027-01-25")).toBe(34);
    expect(diasAteFim("2027-03-05")).toBe(0);
    expect(ehSexta("2027-01-08")).toBe(true);
    expect(ehSexta("2027-01-09")).toBe(false);
  });
  it("o aviso de sexta só aparece a partir da volta ao presencial (04/01)", () => {
    expect(ehSexta("2027-01-01")).toBe(true);
    expect(avisoDeSexta("2027-01-01")).toBe(false);
    expect(avisoDeSexta("2027-01-08")).toBe(true);
    expect(avisoDeSexta("2027-01-07")).toBe(false);
    expect(avisoDeSexta("2027-02-26")).toBe(true);
    expect(avisoDeSexta("2027-03-05")).toBe(false);
  });
  it("as semanas não mudam: 01 a 03/01 contam como semana 1 e a semana 2 começa em 11/01", () => {
    expect(semanaDaCampanha("2027-01-01")).toBe(1);
    expect(semanaDaCampanha("2027-01-03")).toBe(1);
    expect(semanaDaCampanha("2027-01-10")).toBe(1);
    expect(semanaDaCampanha("2027-01-11")).toBe(2);
  });
  it("a consulta nunca sai do intervalo da campanha", () => {
    expect(fimConsulta("2026-12-30")).toBe("2027-01-01");
    expect(fimConsulta("2027-01-20")).toBe("2027-01-20");
    expect(fimConsulta("2027-04-01")).toBe("2027-02-28");
  });
});

describe("metas e prêmios", () => {
  it("meta da Uhome é R$ 20 milhões e as três equipes somam a meta", () => {
    expect(META_UHOME).toBe(20_000_000);
    expect(Object.values(META_EQUIPE).reduce((s, e) => s + e.meta, 0)).toBe(21_000_000);
    expect(META_EQUIPE["fb61ecda-5c4b-49d7-bda7-ccf9b589da07"].meta).toBe(7_000_000);
    expect(META_EQUIPE["b3a1c3a4-f109-40ae-b5d4-15eff3a541ab"].meta).toBe(7_000_000);
    expect(META_EQUIPE["7a270cc1-a457-4a02-8a62-462ba5a98937"].meta).toBe(7_000_000);
  });
  it("degraus: 500 mil cinema, 1 milhão ingresso, 2 milhões ingresso e 2 noites", () => {
    expect(DEGRAUS.map((d) => d.vgv)).toEqual([500_000, 1_000_000, 2_000_000]);
    expect(degraus(499_999).lista.filter((d) => d.conquistado)).toHaveLength(0);
    expect(degraus(500_000).lista.filter((d) => d.conquistado)).toHaveLength(1);
    const r = degraus(620_000);
    expect(r.proximo?.vgv).toBe(1_000_000);
    expect(r.falta).toBe(380_000);
    expect(degraus(2_000_000).proximo).toBeNull();
  });
  it("o sol vai de 0% a 100% e não passa disso", () => {
    expect(pctDe(0, 1_000_000)).toBe(0);
    expect(pctDe(620_000, 1_000_000)).toBe(62);
    expect(pctDe(3_000_000, 1_000_000)).toBe(100);
  });
});

describe("mural e quiz", () => {
  it("o mural tem 36 lugares e abre mais quando passa de 36", () => {
    expect(lugaresNoMural(0)).toBe(36);
    expect(lugaresNoMural(36)).toBe(36);
    expect(lugaresNoMural(37)).toBe(48);
  });
  it("a primeira carga não comemora vendas antigas; depois só as novas", () => {
    expect(vendasNovas(["a", "b"], null)).toEqual({ novas: [], vistas: ["a", "b"] });
    expect(vendasNovas(["a", "b", "c"], ["a", "b"]).novas).toEqual(["c"]);
  });
  it("semana da campanha vai de 1 a 8", () => {
    expect(semanaDaCampanha("2026-12-30")).toBe(1);
    expect(semanaDaCampanha("2027-01-04")).toBe(1);
    expect(semanaDaCampanha("2027-01-11")).toBe(2);
    expect(semanaDaCampanha("2027-02-28")).toBe(8);
  });
  it("mostra o tempo do ranking como no desenho", () => {
    expect(tempoCurto(68_000)).toBe("1min08");
    expect(tempoCurto(58_000)).toBe("0min58");
  });
});
