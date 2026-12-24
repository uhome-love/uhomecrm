import { defineTool } from "@lovable.dev/mcp-js";
import { consultar } from "../supabase";

export default defineTool({
  name: "quem_sou_eu",
  title: "Quem sou eu",
  description:
    "Mostra quem está conectado ao UhomeSales: nome, cargo, alcance dos dados (próprios, equipe ou empresa) e, para gerentes, os corretores da equipe. Somente leitura.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: (_args, ctx) => consultar(ctx, "mcp_quem_sou_eu"),
});
