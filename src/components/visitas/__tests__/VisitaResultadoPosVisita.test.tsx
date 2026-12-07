import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const updateSpy = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ update: (u: unknown) => { updateSpy(u); return { eq: () => Promise.resolve({ error: null }) }; } }) },
}));
vi.mock("@/lib/visitaResultadoRouting", () => ({ routeLeadAfterVisita: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import VisitaResultadoDialogMod from "../VisitaResultadoDialog";
import * as Mod from "../VisitaResultadoDialog";
import { registrarResultadoVisita } from "@/lib/registrarResultadoVisita";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Dialog = (VisitaResultadoDialogMod ?? (Mod as any).VisitaResultadoDialog ?? (Mod as any).default) as React.ComponentType<any>;

const botao = () => screen.getByRole("button", { name: /salvar registro/i });
const escrever = (valor: string) =>
  fireEvent.change(screen.getByPlaceholderText(/O que rolou/i), { target: { value: valor } });

describe("Registro da visita: texto + situação + próximo passo", () => {
  beforeEach(() => updateSpy.mockClear());

  it("Vai pensar: só libera com texto, próximo passo e quando; envia tarefa e Pós-Visita", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<Dialog open onClose={() => {}} onSubmit={onSubmit} nomeCliente="Teste" />);
    escrever("Gostou, vai decidir com a esposa");
    fireEvent.click(screen.getByText(/Vai pensar/));
    expect(botao()).toBeDisabled();
    fireEvent.click(screen.getByText(/Retornar contato/));
    expect(botao()).toBeDisabled();
    fireEvent.click(screen.getByText("Em 2 dias"));
    expect(botao()).toBeEnabled();
    fireEvent.click(botao());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toBe("gostou_vai_pensar");
    expect(onSubmit.mock.calls[0][2]).toMatchObject({ situacao: "vai_pensar", tarefa: "Retornar contato", destino_tipo: "pos_visita" });
  });

  it("Outras opções: corretor escolhe a etapa (Atendimento)", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<Dialog open onClose={() => {}} onSubmit={onSubmit} nomeCliente="Teste" />);
    escrever("Quer casa com pátio na zona sul");
    fireEvent.click(screen.getByText(/Quer ver outras opções/));
    fireEvent.change(screen.getByPlaceholderText(/Bairro/), { target: { value: "Zona Sul" } });
    fireEvent.click(screen.getByRole("button", { name: "Atendimento" }));
    fireEvent.click(screen.getByText("Amanhã"));
    fireEvent.click(botao());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][2]).toMatchObject({ situacao: "outras_opcoes", destino_tipo: "qualificacao", perfil_busca: "Região: Zona Sul" });
  });

  it("Sem interesse → Descartar não pede data e marca descarte sugerido", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<Dialog open onClose={() => {}} onSubmit={onSubmit} nomeCliente="Teste" />);
    escrever("Não gostou de nada, sem interesse");
    fireEvent.click(screen.getByText(/Sem interesse/));
    fireEvent.click(screen.getByText(/Descartar/));
    expect(botao()).toBeEnabled();
    fireEvent.click(botao());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][2]).toMatchObject({ descarte_sugerido: true, tarefa: null });
  });

  it("No Show: só exige o texto", () => {
    render(<Dialog open onClose={() => {}} onSubmit={vi.fn()} nomeCliente="Teste" defaultResultado="nao_compareceu" />);
    escrever("Cliente não atendeu o telefone");
    expect(botao()).toBeEnabled();
  });

  it("registro grava temperatura, próximo passo e data no cliente e no histórico", async () => {
    const updateStatus = vi.fn();
    await registrarResultadoVisita(
      { id: "v1", pipeline_lead_id: "l1", data_visita: "2020-01-01", hora_visita: "10:00", corretor_id: "c1", nome_cliente: "T" } as never,
      "gostou_vai_pensar", "Vai decidir com a esposa",
      { temperatura: "morno", objecao: "Preço alto", proxima_acao: "Ligar sexta", data_proxima_acao: "2099-01-10" },
      { updateVisita: vi.fn(), updateStatus, userId: "u1" },
    );
    expect(updateStatus.mock.calls[0][2]).toContain("Próximo passo: Ligar sexta (10/01/2099)");
    expect(updateSpy).toHaveBeenCalledWith(expect.objectContaining({ temperatura: "morno", proxima_acao: "Ligar sexta", data_proxima_acao: "2099-01-10" }));
  });
});
