/**
 * _shared/oauthGuard.ts — barra tokens OAuth de conectores externos (MCP).
 *
 * Tokens emitidos pelo servidor OAuth carregam a claim `client_id`; sessões
 * normais do CRM não. O conector é somente leitura, então nenhuma função do
 * CRM aceita esse tipo de token: só o servidor MCP atende conectores.
 * A assinatura é conferida depois, pelo fluxo normal de cada função; aqui só
 * lemos a claim para recusar cedo. Token ilegível segue para a validação normal.
 */
import { corsHeaders } from "./cors.ts";

function payloadDoToken(token: string): Record<string, unknown> | null {
  const partes = token.split(".");
  if (partes.length !== 3) return null;
  try {
    const b64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const obj = JSON.parse(json);
    return obj && typeof obj === "object" ? obj as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

/** true quando as claims pertencem a um token OAuth de conector. */
export function claimsDeConector(claims: Record<string, unknown> | null | undefined): boolean {
  const id = claims?.client_id;
  return typeof id === "string" && id.length > 0;
}

/** true quando o Authorization do pedido é um token OAuth de conector. */
export function pedidoDeConector(req: Request): boolean {
  const h = req.headers.get("Authorization") ?? req.headers.get("authorization") ?? "";
  if (!h.toLowerCase().startsWith("bearer ")) return false;
  return claimsDeConector(payloadDoToken(h.slice(7).trim()));
}

/** Devolve 403 para token de conector; null para qualquer outro pedido. */
export function recusarConector(req: Request): Response | null {
  if (!pedidoDeConector(req)) return null;
  return new Response(
    JSON.stringify({ error: "Conector somente leitura: esta ação não está disponível para agentes." }),
    { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
}
