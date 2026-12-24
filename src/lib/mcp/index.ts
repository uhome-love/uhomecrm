// Servidor MCP do UhomeSales — Fase 0 + MVP de leitura (aprovado em 23/12/2026).
// Somente leitura: três consultas, sempre como o usuário que conectou.
import { auth, defineMcp } from "@lovable.dev/mcp-js";
import quemSouEuTool from "./tools/quem-sou-eu";
import meuDiaTool from "./tools/meu-dia";
import buscarLeadTool from "./tools/buscar-lead";

// O Vite embute a referência estável do projeto; o emissor precisa ser o endereço direto.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "uhome-sales-crm",
  title: "Uhome Sales CRM",
  version: "0.1.0",
  instructions:
    "Ferramentas somente leitura do CRM UhomeSales, sempre em nome da pessoa que conectou. Comece por `quem_sou_eu` para saber o alcance dos dados. Use `meu_dia` para a varredura priorizada do dia e `buscar_lead` para localizar um cliente e ver a ficha resumida. Nada aqui grava no CRM nem envia mensagem a cliente. Não invente preço, estoque ou condição de imóvel: esses dados não são fornecidos por este conector. Horários em Brasília (BRT).",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [quemSouEuTool, meuDiaTool, buscarLeadTool],
});
