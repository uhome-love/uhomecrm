import { describe, expect, it } from "vitest";
import { podeIniciarNovaCompra, seloNovaCompra, unidadeJaVendida, type CompraCliente } from "./novaCompra";

const venda: CompraCliente = { id: "v1", fase: "ganho", empreendimento: "Skyglass", empreendimento_canonico_id: "sky", unidade: "820", vgv_final: 371000, proposta_valor: null, vgv_estimado: 371000, data_assinatura: "2026-12-20" };
const aberta: CompraCliente = { ...venda, id: "n2", fase: "em_negociacao", empreendimento: "Connect JW", empreendimento_canonico_id: "cjw", unidade: "1203", vgv_final: null, data_assinatura: null };

describe("nova compra do mesmo cliente", () => {
  it("cliente com venda assinada e sem negociação aberta pode iniciar outra compra", () => {
    expect(podeIniciarNovaCompra([venda])).toBe(true);
  });
  it("só uma nova compra em andamento por vez", () => {
    expect(podeIniciarNovaCompra([venda, aberta])).toBe(false);
  });
  it("cliente sem venda assinada não usa o caminho de nova compra", () => {
    expect(podeIniciarNovaCompra([aberta])).toBe(false);
    expect(podeIniciarNovaCompra([])).toBe(false);
  });
  it("recusa a mesma unidade do mesmo empreendimento de uma venda assinada", () => {
    expect(unidadeJaVendida([venda], "sky", " 820 ")).toBe(true);
    expect(unidadeJaVendida([venda], "sky", "821")).toBe(false);
    expect(unidadeJaVendida([venda], "cjw", "820")).toBe(false);
  });
  it("selo aparece só enquanto a nova compra está em andamento", () => {
    expect(seloNovaCompra({ nova_compra: true }, "proposta")).toBe("Nova compra");
    expect(seloNovaCompra({ nova_compra: true }, "venda")).toBeNull();
    expect(seloNovaCompra({}, "proposta")).toBeNull();
  });
});
