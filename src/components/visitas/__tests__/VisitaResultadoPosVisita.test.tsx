import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const updateSpy = vi.fn();
const rpcSpy = vi.fn();
vi.mock("@/integrations/supabase/client", () => {
  const consulta = { eq: () => consulta, single: () => Promise.resolve({ data: { id: "etapa-teste" }, error: null }) };
  return { supabase: {
    rpc: (...args: unknown[]) => rpcSpy(...args),
    from: () => ({ update: (u: unknown) => { updateSpy(u); return { eq: () => Promise.resolve({ error: null }) }; }, select: () => consulta }),
  } };
});
vi.mock("@/lib/visitaResultadoRouting", () => ({ routeLeadAfterVisita: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import VisitaResultadoDialogMod from "../VisitaResultadoDialog";
import { registrarResultadoVisita } from "@/lib/registrarResultadoVisita";

const Dialog = (props: React.ComponentProps<typeof VisitaResultadoDialogMod>) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><VisitaResultadoDialogMod {...props} /></QueryClientProvider>;

const botao = () => screen.getByRole("button", { name: /salvar registro/i });
const escrever = (valor: string) =>
  fireEvent.change(screen.getByPlaceholderText(/O que rolou/i), { target: { value: valor } });

describe("Registro da visita: texto + situação + próximo passo", () => {
  beforeEach(() => { updateSpy.mockClear(); rpcSpy.mockReset(); });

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

  it("Sem interesse → Descartar exige motivo e tipo, sem data de tarefa", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<Dialog open onClose={() => {}} onSubmit={onSubmit} nomeCliente="Teste" />);
    escrever("Não gostou de nada, sem interesse");
    fireEvent.click(screen.getByText(/Sem interesse/));
    fireEvent.click(screen.getByText(/Descartar/));
    expect(botao()).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /Sem interesse no momento/ }));
    expect(botao()).toBeEnabled();
    fireEvent.click(botao());
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][2]).toMatchObject({ passo_id: "descartar", destino_tipo: "descarte", descarte: { tipo: "reengajavel", motivo: "sem_interesse_momento" }, tarefa: null });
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
  it("nova situação usa transação única e não executa gravações separadas", async () => {
    rpcSpy.mockResolvedValue({ data: { ok: true }, error: null });
    const updateVisita = vi.fn();
    await registrarResultadoVisita({ id: "v1", pipeline_lead_id: "l1", data_visita: "2020-01-01" } as never, "gostou_vai_pensar", "Vai decidir com a esposa", { situacao: "vai_pensar", passo_id: "retorno", data_proxima_acao: "2026-12-09" }, { updateVisita, updateStatus: vi.fn() });
    expect(rpcSpy).toHaveBeenCalledWith("registrar_resultado_visita", expect.objectContaining({ p_visita_id: "v1", p_dados: expect.objectContaining({ situacao: "vai_pensar", passo_id: "retorno" }) }));
    expect(updateVisita).not.toHaveBeenCalled();
    expect(updateSpy).not.toHaveBeenCalled();
  });
  it("erro na transação impede confirmação do registro", async () => {
    rpcSpy.mockResolvedValue({ data: null, error: { message: "Falha ao criar tarefa" } });
    await expect(registrarResultadoVisita({ id: "v1", data_visita: "2020-01-01" } as never, "gostou_vai_pensar", "Vai decidir com a esposa", { situacao: "vai_pensar", passo_id: "retorno" }, { updateVisita: vi.fn(), updateStatus: vi.fn() })).rejects.toThrow("Falha ao criar tarefa");
  });
  it("falha de salvamento mantém o diálogo aberto para tentar novamente", async () => {
    const close = vi.fn();
    render(<Dialog open onClose={close} onSubmit={vi.fn().mockRejectedValue(new Error("Falha temporária"))} nomeCliente="Teste" />);
    escrever("Gostou, vai decidir com a esposa");
    fireEvent.click(screen.getByText(/Vai pensar/)); fireEvent.click(screen.getByText(/Retornar contato/)); fireEvent.click(screen.getByText("Amanhã")); fireEvent.click(botao());
    await waitFor(() => expect(botao()).toBeEnabled());
    expect(close).not.toHaveBeenCalled();
  });
});
