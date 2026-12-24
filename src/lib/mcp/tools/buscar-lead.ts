import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { consultar } from "../supabase";

export default defineTool({
  name: "buscar_lead",
  title: "Buscar lead",
  description:
    "Procura leads do UhomeSales dentro do alcance de quem conectou. Com `termo` (nome ou os 4 dígitos finais do telefone) devolve até 10 leads com etapa, corretor e empreendimento. Com `lead_id` devolve a ficha resumida: etapa, tarefas pendentes, visitas e histórico recente. O telefone aparece só com os 4 dígitos finais. Somente leitura.",
  inputSchema: {
    termo: z.string().trim().min(3).max(80).optional().describe("Nome do cliente (mínimo 3 letras) ou 4 dígitos finais do telefone."),
    lead_id: z.string().uuid().optional().describe("Identificador do lead devolvido por uma busca anterior ou por meu_dia."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ termo, lead_id }, ctx) => {
    if (lead_id) return consultar(ctx, "mcp_buscar_lead", { p_lead_id: lead_id });
    if (termo) return consultar(ctx, "mcp_buscar_lead", { p_termo: termo });
    throw new ToolError("Informe `termo` ou `lead_id`.");
  },
});
