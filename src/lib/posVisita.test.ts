import { describe, expect, it } from "vitest";
import { posVisitaDesatualizada, POS_VISITA_SITUACOES } from "./posVisita";
import { applyStageView, substatusDaEtapa } from "./stageViewPrefs";

const agora = Date.parse("2026-12-08T11:30:00-03:00");
describe("Pós-visita", () => {
  it("tem as quatro situações aprovadas", () => {
    expect(POS_VISITA_SITUACOES.map(s => s.value)).toEqual(["quer_avancar", "vai_pensar", "outras_opcoes", "sem_interesse"]);
  });
  it("fica desatualizada em exatamente 3 dias sem contato", () => {
    const flags = { situacao_pos_visita: "vai_pensar", situacao_pos_visita_em: "2026-12-05T11:30:00-03:00" };
    expect(posVisitaDesatualizada(flags, null, agora - 1)).toBe(false);
    expect(posVisitaDesatualizada(flags, null, agora)).toBe(true);
  });
  it("contato recente reinicia os 3 dias", () => {
    expect(posVisitaDesatualizada({ situacao_pos_visita: "vai_pensar", situacao_pos_visita_em: "2026-12-01T11:30:00-03:00" }, "2026-12-07T11:30:00-03:00", agora)).toBe(false);
  });
  it("não inventa situação para visita antiga sem registro", () => {
    expect(posVisitaDesatualizada({ interesse: "alto" }, null, agora)).toBe(false);
  });
  it("filtra a coluna Pós-Visita pela situação registrada", () => {
    const config = substatusDaEtapa("pos_visita", "Pós-Visita");
    expect(config?.campo).toBe("situacao_pos_visita");
    const leads = [{ id: "1", created_at: "2026-12-01", flag_status: { situacao_pos_visita: "vai_pensar" } }, { id: "2", created_at: "2026-12-01", flag_status: { situacao_pos_visita: "quer_avancar" } }];
    expect(applyStageView(leads, { sort: "padrao", sub: ["vai_pensar"] }, config?.campo ?? null, {}).map(l => l.id)).toEqual(["1"]);
  });
});