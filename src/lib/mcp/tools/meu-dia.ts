import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { consultar } from "../supabase";

export default defineTool({
  name: "meu_dia",
  title: "Meu dia",
  description:
    "Varredura do dia no UhomeSales, em ordem de prioridade: visitas sem resultado registrado, visitas de hoje, leads novos ou sem contato, tarefas vencidas e tarefas de hoje. Traz o resumo em números e até 30 pendências. Corretor vê só as suas; gerente vê a equipe; diretor e administrador veem a empresa. Somente leitura: não altera nada no CRM. Horários em Brasília.",
  inputSchema: {
    corretor_id: z
      .string()
      .uuid()
      .optional()
      .describe("Opcional, para gerente, diretor ou administrador: limita a varredura a um corretor do seu alcance."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ corretor_id }, ctx) =>
    consultar(ctx, "mcp_meu_dia", corretor_id ? { p_corretor_id: corretor_id } : {}),
});
