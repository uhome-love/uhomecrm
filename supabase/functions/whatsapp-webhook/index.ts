import { interesseDeclarado } from "../_shared/interesseDeclarado.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { hmacSha256Hex, timingSafeEqual, logAuthMissing } from "../_shared/webhook-signature.ts";
import { registrarResposta } from "../_shared/contatoEnvio.ts";
import { novoContatoWhatsApp } from "../_shared/liaRecuperaRespostas.ts";
import { contextoRealRecupera } from "../_shared/liaRecuperaContexto.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// ── Mapa template de reengajamento → empreendimento (Lake Baikal, Casa Tua, etc.) ──
function empreendimentoFromTemplate(templateName?: string | null): string | null {
  const t = (templateName ?? "").toString().trim().toLowerCase();
  if (!t) return null;
  if (t.includes("openarvoredo") || t.includes("open_arvoredo") || t.includes("open arvoredo") || t.includes("opendezembro")) return "Open Arvoredo";
  if (t.includes("openbosque") || t.includes("openoutlet") || t.includes("open_bosque") || t.includes("open bosque")) return "Open Bosque";
  if (t.includes("lakebaical") || t.includes("lake baical") || t.includes("lakebaikal")) return "Lake Baikal";
  if (t.includes("canoas")) return "Casa Tua Canoas";
  if (t.includes("casatua") || t.includes("casa tua") || t.includes("casa_tua")) return "Casa Tua Porto Alegre";
  if (t.includes("vivid")) return "Vivid Terrace";
  if (t.includes("atrio") || t.includes("átrio")) return "Átrio";
  return null;
}

// ── Corpo do template enviado (para a linha do tempo do lead) ──
const tplBodyCache = new Map<string, string | null>();
async function fetchTemplateBody(templateName: string): Promise<string | null> {
  if (tplBodyCache.has(templateName)) return tplBodyCache.get(templateName) ?? null;
  let body: string | null = null;
  try {
    const waba = Deno.env.get("WHATSAPP_BUSINESS_ACCOUNT_ID") || "";
    const token = Deno.env.get("WHATSAPP_ACCESS_TOKEN") || "";
    if (waba && token) {
      const r = await fetch(`https://graph.facebook.com/v21.0/${waba}/message_templates?name=${encodeURIComponent(templateName)}&fields=name,components&limit=5`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const j = await r.json().catch(() => ({}));
      const tpl = (j?.data || []).find((t: any) => t.name === templateName) || j?.data?.[0];
      const comp = (tpl?.components || []).find((c: any) => c.type === "BODY");
      body = comp?.text || null;
    }
  } catch (_e) { /* best-effort */ }
  tplBodyCache.set(templateName, body);
  return body;
}

// Push no celular do corretor dono quando o lead dele responde SIM ao disparo (best-effort).
async function pushReengajado(supabase: any, userId: string, nome: string, tplName: string, leadId: string) {
  try {
    const emp = empreendimentoFromTemplate(tplName);
    const { error } = await supabase.functions.invoke("send-push", {
      body: {
        user_id: userId,
        title: `🔥 ${nome} respondeu SIM ao disparo`,
        body: emp ? `Interesse em ${emp}. O lead é seu — entre em contato agora!` : "O lead é seu — entre em contato agora!",
        url: `/pipeline-leads?lead=${leadId}`,
      },
    });
    if (error) throw error;
  } catch (e) {
    console.error("send-push lead_reengajado error:", e);
    try {
      await supabase.from("ops_events").insert({
        fn: "whatsapp-webhook", level: "warn", category: "notificacao",
        message: "push_reengajamento_falhou",
        ctx: { pipeline_lead_id: leadId, corretor_id: userId },
        error_detail: String((e as Error)?.message || e).slice(0, 300),
      });
    } catch (_) { /* best-effort */ }
  }
}

async function registrarMensagemEnviadaNaTimeline(
  supabase: any, leadId: string | null, tplName: string, resposta: string, nome: string | null,
) {
  if (!leadId) return;
  try {
    const raw = await fetchTemplateBody(tplName);
    const primeiro = (nome || "").trim().split(/\s+/)[0] || "";
    const texto = raw ? raw.replace(/\{\{\s*1\s*\}\}/g, primeiro || "{{1}}") : null;
    const { error } = await supabase.from("pipeline_atividades").insert({
      pipeline_lead_id: leadId,
      tipo: "whatsapp",
      titulo: `📩 Mensagem do disparo "${tplName}" — cliente respondeu SIM`,
      descricao: `${texto ? `Mensagem enviada:\n${texto.slice(0, 1500)}\n\n` : `Template enviado: "${tplName}".\n\n`}Cliente respondeu: "${resposta.slice(0, 120)}"`,
      data: new Date().toISOString().slice(0, 10),
      status: "concluida",
      created_by: "00000000-0000-0000-0000-000000000000",
    });
    if (error) throw error;
  } catch (e) {
    console.error("timeline mensagem enviada error:", e);
    try {
      await supabase.from("ops_events").insert({
        fn: "whatsapp-webhook", level: "error", category: "timeline",
        message: "timeline_mensagem_disparo_falhou",
        ctx: { pipeline_lead_id: leadId, template: tplName },
        error_detail: String((e as any)?.message || e).slice(0, 300),
      });
    } catch (_) { /* best-effort */ }
  }
}

// ── Descobre o empreendimento pelo disparo de reengajamento que o lead respondeu ──
// Tenta primeiro pelo wamid respondido (context.id), depois por telefone.
async function resolveReengEmpreendimento(
  supabase: any, repliedToWamid: string | null, from: string
): Promise<string | null> {
  try {
    if (repliedToWamid) {
      const { data } = await supabase
        .from("reengajamento_meta_disparos")
        .select("template_name")
        .eq("wamid", repliedToWamid)
        .maybeSingle();
      const emp = empreendimentoFromTemplate(data?.template_name);
      if (emp) return emp;
    }
    // últimos 8 dígitos: cobre número com e sem o 9 (WhatsApp às vezes devolve sem)
    const tail = (from || "").replace(/\D/g, "").slice(-8);
    if (tail) {
      const { data } = await supabase
        .from("reengajamento_meta_disparos")
        .select("template_name")
        .ilike("phone", `%${tail}%`)
        .order("created_at", { ascending: false })
        .limit(5);
      for (const d of (data || []) as any[]) {
        const emp = empreendimentoFromTemplate(d.template_name);
        if (emp) return emp;
      }
    }
  } catch (_e) { /* best-effort */ }
  return null;
}

async function callAIReply(supabaseUrl: string, serviceKey: string, telefone: string, nome_contato: string, mensagem: string, lead_id: string, tipo_mensagem: string) {
  try {
    const resp = await fetch(`${supabaseUrl}/functions/v1/whatsapp-ai-reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
      body: JSON.stringify({ telefone, nome_contato, mensagem, lead_id, tipo_mensagem }),
    });
    const result = await resp.json();
    console.log(`🤖 AI reply result for ${telefone}:`, result?.ok ? "sent" : result?.error || "unknown");
  } catch (e) {
    console.error("AI reply call failed:", e);
  }
}

// ── Log to whatsapp_ai_log ──
async function logWhatsAppEntry(supabase: any, data: Record<string, unknown>) {
  try {
    await supabase.from("whatsapp_ai_log").insert(data);
  } catch (e) {
    console.error("whatsapp_ai_log insert failed:", e);
  }
}

// ── Notify orchestrator for lead scoring ──
async function notifyOrchestrator(supabaseUrl: string, serviceKey: string, event_type: string, pipeline_lead_id: string, canal: string, metadata?: Record<string, any>) {
  try {
    await fetch(`${supabaseUrl}/functions/v1/nurturing-orchestrator`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
      body: JSON.stringify({ event_type, pipeline_lead_id, canal, metadata }),
    });
  } catch (e) {
    console.error("Orchestrator notify failed:", e);
  }
}

// ── Set 24h conversation window on a pipeline lead ──
async function setConversationWindow(supabase: any, leadId: string) {
  const windowUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await supabase.from("pipeline_leads").update({ conversation_window_until: windowUntil }).eq("id", leadId);
  return windowUntil;
}

// ── Distribute lead via roleta ──
function isNegativeIntent(text: string): boolean {
  if (!text) return false;
  const t = text.trim().toLowerCase();
  if (!t) return false;
  if (/^(n[aã]o|n|nop|nao quero|n[aã]o quero|n[aã]o tenho interesse|sem interesse|j[aá] comprei|stop|cancela|cancelar|para|parar|remover|sair|descadastrar)\b/.test(t)) return true;
  if (/\b(n[aã]o\s+tenho\s+interesse|sem\s+interesse|n[aã]o\s+me\s+interess|n[aã]o\s+tenho\s+mais\s+interesse|por\s+hora\s+n[aã]o|por\s+enquanto\s+n[aã]o|n[aã]o\s+posso|n[aã]o\s+quero\s+mais|j[aá]\s+comprei|j[aá]\s+fechei|n[aã]o\s+sou\s+eu|n[aã]o\s+conhe[çc]o|n[aã]o\s+vou\s+(querer|comprar)|desisti|n[aã]o\s+pretendo)\b/.test(t)) return true;
  return false;
}

function isPositiveIntent(text: string): boolean {
  if (!text) return false;
  const t = text.trim().toLowerCase();
  if (!t) return false;
  // SHORT-CIRCUIT: se há intenção negativa explícita, nunca é positivo (cobre "não tenho interesse")
  if (isNegativeIntent(t)) return false;
  // Botões/respostas curtas claras
  if (/^(sim|s|claro|quero|quero sim|tenho interesse|interessado|interessada|pode enviar|pode mandar|aceito|👍|✅|🙏|ok|okay|bora|vamos|positivo|afirmativo|com certeza|certeza|gostaria|me interessa|sim por favor|sim, por favor|sim quero|sim pode)\b/.test(t)) return true;
  // Frases que indicam interesse claro — exigem que NÃO haja negação dos 25 chars anteriores
  const POS_PHRASES = /\b(quero saber|quero conhecer|tenho interesse|me interessei|gostaria de saber|gostaria de conhecer|gostaria de mais informa|pode me enviar|pode me passar|me envia|me manda|manda a|envia a|me chama)\b/g;
  let m: RegExpExecArray | null;
  while ((m = POS_PHRASES.exec(t)) !== null) {
    const start = Math.max(0, m.index - 25);
    const before = t.slice(start, m.index);
    if (!/\b(n[aã]o|sem|nem|jamais|nunca)\b/.test(before)) return true;
  }
  return false;
}

async function distributeViroleta(supabaseUrl: string, serviceKey: string, leadId: string) {
  try {
    await fetch(`${supabaseUrl}/functions/v1/distribute-lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
      body: JSON.stringify({ pipeline_lead_id: leadId }),
    });
    console.log(`🔄 Lead ${leadId} sent to roleta for distribution`);
  } catch (e) {
    console.error("Distribute lead failed:", e);
  }
}



Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // ---------- GET: Meta webhook verification ----------
  if (req.method === "GET") {
    const url = new URL(req.url);
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");
    const verifyToken = Deno.env.get("WHATSAPP_WEBHOOK_VERIFY_TOKEN");
    if (mode === "subscribe" && token === verifyToken) {
      console.log("✅ Webhook verified");
      return new Response(challenge, { status: 200, headers: corsHeaders });
    }
    return new Response("Forbidden", { status: 403, headers: corsHeaders });
  }

  // ---------- POST: Status updates & messages from Meta ----------
  if (req.method === "POST") {
    try {
      const rawBody = await req.text();
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

      // ── Auth ENFORCEMENT — valida a assinatura HMAC-SHA256 da Meta ──
      // Meta assina o payload com o App Secret no header X-Hub-Signature-256
      // ("sha256=<hex>"). Depois do período em log-only e da correção do
      // META_WEBHOOK_SECRET (08/08/2026, confirmada por ~1h30 sem falhas),
      // passamos a BLOQUEAR (401) quando a assinatura é ausente/inválida —
      // só a Meta real entra; requisições forjadas caem.
      {
        const appSecret = Deno.env.get("META_WEBHOOK_SECRET");
        const sigHeader = req.headers.get("x-hub-signature-256");
        let authOk = false;
        if (appSecret && sigHeader) {
          const expected = "sha256=" + (await hmacSha256Hex(appSecret, rawBody));
          authOk = timingSafeEqual(expected, sigHeader);
        }
        if (!authOk) {
          console.warn(
            "[whatsapp-webhook][auth] assinatura ausente/inválida. " +
            `has_header=${!!sigHeader} secret_configured=${!!appSecret}`
          );
          await logAuthMissing(supabaseUrl, serviceKey, "whatsapp-webhook", "whatsapp_webhook_signature_missing", {
            has_signature_header: !!sigHeader,
            secret_configured: !!appSecret,
            user_agent: req.headers.get("user-agent") || null,
          });
          // Bloqueia SÓ quando há segredo configurado. Se o segredo sumir
          // (misconfiguração do servidor), registra mas deixa passar — para
          // não derrubar a integração da Meta por engano (fail-open seguro).
          if (appSecret) {
            return new Response(JSON.stringify({ error: "invalid signature" }), {
              status: 401,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }
        }
      }

      const body = JSON.parse(rawBody);
      const supabase = createClient(supabaseUrl, serviceKey);

      const entries = body?.entry || [];
      let updatedCount = 0;

      for (const entry of entries) {
        const changes = entry?.changes || [];
        for (const change of changes) {
          const value = change?.value;
          if (!value) continue;

          // ── Process message statuses ──
          const statuses = value?.statuses || [];
          for (const status of statuses) {
            const waMessageId = status?.id;
            const statusType = status?.status;
            const timestamp = status?.timestamp;
            if (!waMessageId) continue;

            const ts = timestamp
              ? new Date(parseInt(timestamp) * 1000).toISOString()
              : new Date().toISOString();

            const updateData: Record<string, string> = {};
            switch (statusType) {
              case "sent": updateData.status_envio = "sent"; break;
              case "delivered": updateData.status_envio = "delivered"; updateData.delivered_at = ts; break;
              case "read": updateData.status_envio = "read"; updateData.read_at = ts; break;
              case "failed":
                updateData.status_envio = "failed";
                updateData.error_message = status?.errors?.[0]?.title || "Meta delivery failed";
                break;
              default: continue;
            }

            const { error } = await supabase
              .from("whatsapp_campaign_sends")
              .update(updateData)
              .eq("message_id", waMessageId);

            if (error) {
              console.error(`❌ Error updating ${waMessageId}:`, error.message);
            } else {
              updatedCount++;
            }

            // ── Reengajamento Meta: atualiza disparo pelo wamid ──
            const metaPatch: Record<string, unknown> = {};
            if (statusType === "sent") metaPatch.status = "sent";
            if (statusType === "delivered") { metaPatch.status = "delivered"; metaPatch.delivered_at = ts; }
            if (statusType === "read") { metaPatch.status = "read"; metaPatch.read_at = ts; }
            if (statusType === "failed") { metaPatch.status = "failed"; metaPatch.error_text = status?.errors?.[0]?.title || "Meta delivery failed"; }
            if (Object.keys(metaPatch).length > 0) {
              await supabase
                .from("reengajamento_meta_disparos")
                .update(metaPatch)
                .eq("wamid", waMessageId);
            }

            // ── Lista de supressão automática (proteção de qualidade do número) ──
            // 131049 = "healthy ecosystem engagement" (throttle Meta) → cooldown 30d
            // 131026 = "Message undeliverable" (número sem WhatsApp) → permanente
            // 131050 = recipient parou de receber marketing (opt-out) → permanente
            // 130472 = "User's number is part of an experiment" → cooldown 7d
            if (statusType === "failed") {
              const errObj = status?.errors?.[0] || {};
              const code = String(errObj?.code ?? "");
              const title = String(errObj?.title || errObj?.message || "");
              const recipient = String(status?.recipient_id || "").replace(/\D/g, "");
              const last8 = recipient.length >= 8 ? recipient.slice(-8) : recipient;
              const isOptOut = /stop receiving marketing|opt[\s-]?out/i.test(title) || code === "131050";
              const isUndeliverable = code === "131026" || /undeliverable/i.test(title);
              const isEcosystem = code === "131049" || /healthy ecosystem/i.test(title);
              const isExperiment = code === "130472" || /experiment/i.test(title);

              if (recipient && last8 && (isOptOut || isUndeliverable || isEcosystem || isExperiment)) {
                // Parâmetros de retry/cooldown configuráveis
                const { data: cfgRetry } = await supabase
                  .from("reengajamento_config")
                  .select("retry_131049_dias, retry_max_tentativas")
                  .limit(1)
                  .maybeSingle();
                const retryDias = Math.max(1, Number((cfgRetry as any)?.retry_131049_dias ?? 5));
                const retryMax = Math.max(1, Number((cfgRetry as any)?.retry_max_tentativas ?? 3));

                // Resolve template para auditoria
                const { data: disp } = await supabase
                  .from("reengajamento_meta_disparos")
                  .select("template_name")
                  .eq("wamid", waMessageId)
                  .maybeSingle();

                const { data: existing } = await supabase
                  .from("meta_supressao")
                  .select("id, ocorrencias, suprimir_ate")
                  .eq("telefone_last8", last8)
                  .maybeSingle();

                const newOcorr = (existing?.ocorrencias || 0) + 1;
                const jaPermanente = existing && existing.suprimir_ate === null;

                // Define código/motivo/janela conforme o tipo de falha
                let suprimirAte: string | null = null; // null = permanente
                let motivo = title || "Falha Meta";
                let codigoSup = code || null;
                if (isUndeliverable) { motivo = "Número indisponível no WhatsApp (131026)"; codigoSup = "undeliverable"; }
                else if (isOptOut) { motivo = "Recusou marketing (opt-out)"; codigoSup = "opt_out"; }
                else if (isEcosystem) {
                  // 131049 NÃO é descarte: retry agendado até esgotar tentativas → aí permanente.
                  codigoSup = "throttle_131049";
                  if (newOcorr >= retryMax) {
                    suprimirAte = null;
                    motivo = `Throttle Meta 131049 — descartado após ${newOcorr} tentativas`;
                  } else {
                    suprimirAte = new Date(Date.now() + retryDias * 24 * 3600 * 1000).toISOString();
                    motivo = `Throttle Meta 131049 — retry agendado (tentativa ${newOcorr}/${retryMax})`;
                  }
                }
                else if (isExperiment) {
                  codigoSup = "experiment_130472";
                  suprimirAte = new Date(Date.now() + retryDias * 24 * 3600 * 1000).toISOString();
                  motivo = "Número em experimento Meta (130472) — retry agendado";
                }

                if (existing) {
                  // Nunca rebaixa um bloqueio permanente para cooldown
                  const finalSuprimirAte = jaPermanente ? null : suprimirAte;
                  await supabase.from("meta_supressao").update({
                    codigo: codigoSup,
                    motivo: jaPermanente ? (existing as any).motivo ?? motivo : motivo,
                    template_name: disp?.template_name || null,
                    suprimir_ate: finalSuprimirAte,
                    ocorrencias: newOcorr,
                  }).eq("id", existing.id);
                } else {
                  await supabase.from("meta_supressao").insert({
                    telefone: recipient, telefone_last8: last8, codigo: codigoSup,
                    motivo, template_name: disp?.template_name || null, suprimir_ate: suprimirAte,
                    ocorrencias: 1,
                  });
                }
              }
            }

            // Notify orchestrator on read
            if (statusType === "read") {
              const { data: sendRecord } = await supabase
                .from("whatsapp_campaign_sends")
                .select("pipeline_lead_id")
                .eq("message_id", waMessageId)
                .maybeSingle();
              if (sendRecord?.pipeline_lead_id) {
                notifyOrchestrator(supabaseUrl, serviceKey, "whatsapp_lido", sendRecord.pipeline_lead_id, "whatsapp");
              }
            }
          }

          // ── Process incoming messages (replies) ──
          const messages = value?.messages || [];
          const contacts = value?.contacts || [];

          for (const msg of messages) {
            const from = msg?.from;
            if (!from) continue;

            const contactName = contacts.find((c: any) => c.wa_id === from)?.profile?.name || null;

            // Parse message content
            let mensagemTexto = "";
            let tipoMsg = "texto";
            let formPhone: string | null = null;
            let formEmail: string | null = null;

            if (msg.type === "text" && msg.text?.body) {
              mensagemTexto = msg.text.body;
              tipoMsg = "texto";
            } else if (msg.type === "interactive" && msg.interactive?.type === "nfm_reply") {
              tipoMsg = "formulario";
              try {
                const responseJson = JSON.parse(msg.interactive.nfm_reply?.response_json || "{}");
                formPhone = responseJson.phone || responseJson.telefone || null;
                formEmail = responseJson.email || null;
                mensagemTexto = JSON.stringify(responseJson);
              } catch {
                mensagemTexto = msg.interactive.nfm_reply?.response_json || "";
              }
            } else if (msg.type === "interactive" && msg.interactive?.type === "button_reply") {
              mensagemTexto = msg.interactive.button_reply?.title || "";
              tipoMsg = "botao";
            } else if (msg.type === "button") {
              mensagemTexto = msg.button?.text || msg.button?.payload || "";
              tipoMsg = "botao";
            } else if (["image", "document", "audio", "video"].includes(msg.type)) {
              mensagemTexto = msg[msg.type]?.caption || `[${msg.type}]`;
              tipoMsg = msg.type;
            } else if (msg.type === "reaction") {
              mensagemTexto = msg.reaction?.emoji || "👍";
              tipoMsg = "reaction";
            } else {
              mensagemTexto = JSON.stringify(msg);
              tipoMsg = msg.type || "desconhecido";
            }

            // Save to whatsapp_respostas
            const { error: insertErr } = await supabase.from("whatsapp_respostas").insert({
              phone: from,
              nome: contactName,
              mensagem: mensagemTexto,
              tipo: tipoMsg,
              payload_raw: msg,
              form_phone: formPhone,
              form_email: formEmail,
            });
            if (insertErr) {
              console.error(`❌ Error saving whatsapp_respostas:`, insertErr.message);
            } else {
              console.log(`📥 Saved response from ${from} (${tipoMsg})`);
            }

            // Update campaign send status to "replied"
            const { data: updatedSends, error } = await supabase
              .from("whatsapp_campaign_sends")
              .update({
                status_envio: "replied",
                replied_at: new Date().toISOString(),
              })
              .eq("telefone_normalizado", from)
              .in("status_envio", ["sent", "delivered", "read"])
              .order("sent_at", { ascending: false })
              .limit(1)
              .select("id, pipeline_lead_id, batch_id");

            if (!error) updatedCount++;

            // ── Reengajamento Meta: detecta resposta a template de nutrição via context.id (wamid original) ──
            const repliedToWamid = msg?.context?.id || null;
            const buttonId = msg?.interactive?.button_reply?.id || msg?.button?.payload || null;
            const buttonTitle = msg?.interactive?.button_reply?.title || msg?.button?.text || "";

            if (msg.type === "reaction" || msg.type === "system") continue;
            const decisao = await registrarResposta(supabase, {
              telefone: from, mensagem: mensagemTexto, payload: buttonId,
              evento: msg.id ?? `resposta:${Date.now()}`,
              novoContato: novoContatoWhatsApp(mensagemTexto, repliedToWamid, buttonId),
            });
            if (decisao.bloqueado || decisao.acao !== "seguir") continue;
            // Resposta ao piloto pertence à Lia; nunca ao roteamento legado/Roleta.
            const recuperacao = await contextoRealRecupera(supabase,from,"",repliedToWamid);
            if (recuperacao) continue;

            // ── Campanha Átrio: verifica se wamid ou telefone bate com evento Átrio recente ──
            try {
              let atrioMatch: any = null;
              if (repliedToWamid) {
                const { data } = await supabase
                  .from("campanha_atrio_eventos")
                  .select("id, lead_id")
                  .eq("mensagem_id_meta", repliedToWamid)
                  .maybeSingle();
                if (data) atrioMatch = data;
              }
              if (!atrioMatch) {
                const last8 = (from || "").replace(/\D/g, "").slice(-8);
                if (last8.length === 8) {
                  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
                  const { data } = await supabase
                    .from("campanha_atrio_eventos")
                    .select("id, lead_id, enviado_em")
                    .eq("status_envio", "sucesso")
                    .gte("enviado_em", cutoff)
                    .ilike("telefone", `%${last8}`)
                    .order("enviado_em", { ascending: false })
                    .limit(1)
                    .maybeSingle();
                  if (data) atrioMatch = data;
                }
              }
              if (atrioMatch) {
                console.log(`🏛️ Átrio match: forwarding to processar-resposta (lead=${atrioMatch.lead_id})`);
                await fetch(`${supabaseUrl}/functions/v1/campanha-atrio-processar-resposta`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
                  body: JSON.stringify({ wamid: repliedToWamid, from, message: msg }),
                });
                continue;
              }
            } catch (e) {
              console.error("Átrio branch error", e);
            }

            // ── Visita Amanhã: detecta resposta ao template visita_amanha_v1 ──
            // Match por wamid (preferido) OU por telefone (últimos 8 dígitos, últimas 48h) — alguns clientes
            // não enviam context.id em button_reply, e o "from" do WhatsApp pode vir sem o "9" do celular.
            const isButtonReply = !!buttonId || !!buttonTitle;
            const isTextResponse = !!mensagemTexto && !isButtonReply;

            // ─────────────────────────────────────────────────────────────
            // ── Confirmação de Visita: 3º ramo (roda ANTES de Visita Amanhã)
            // Casa resposta do lead ↔ visita futura pendente OU no-show <7d.
            // Ordem de match: button_reply.id → button_reply.title → texto livre.
            // ─────────────────────────────────────────────────────────────
            // Resposta a um disparo de reengajamento NÃO é resposta de visita
            // (senão o "Sim" do disparo vira confirmação de visita e o corretor não é avisado).
            let isReplyToReengajamento = false;
            if (repliedToWamid) {
              const { data: reDisp } = await supabase
                .from("reengajamento_meta_disparos")
                .select("id")
                .eq("wamid", repliedToWamid)
                .maybeSingle();
              isReplyToReengajamento = !!reDisp;
            }
            try {
              const last8cv = (from || "").replace(/\D/g, "").slice(-8);
              if (last8cv.length === 8 && !isReplyToReengajamento) {
                // 1) Resolver pipeline_lead_id pelo telefone (últimos 8 dígitos)
                const { data: leadMatch } = await supabase
                  .from("pipeline_leads")
                  .select("id, nome, corretor_id, gerente_id")
                  .ilike("telefone", `%${last8cv}`)
                  .order("updated_at", { ascending: false })
                  .limit(1)
                  .maybeSingle();

                if (leadMatch?.id) {
                  // 2) Buscar visita elegível: futura/hoje pendente OU no-show últimos 7 dias
                  const todayBRT = new Date(
                    new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })
                  );
                  const todayStr = todayBRT.toISOString().slice(0, 10);
                  const cutoff7d = new Date(todayBRT.getTime() - 7 * 24 * 60 * 60 * 1000)
                    .toISOString()
                    .slice(0, 10);

                  const { data: candidatas } = await supabase
                    .from("visitas")
                    .select(
                      "id, pipeline_lead_id, corretor_id, gerente_id, data_visita, hora_visita, empreendimento, status, confirmacao_status, confirmed_at, resposta_at, resposta_texto, nome_cliente"
                    )
                    .eq("pipeline_lead_id", leadMatch.id)
                    .gte("data_visita", cutoff7d)
                    .order("data_visita", { ascending: false })
                    .limit(10);

                  const visita = (candidatas || []).find((v: any) => {
                    // Futura/hoje pendente
                    if (
                      v.data_visita >= todayStr &&
                      ["marcada", "confirmada", "reagendada"].includes(v.status) &&
                      v.confirmacao_status !== "confirmado"
                    ) return true;
                    // No-show últimos 7 dias
                    if (
                      v.status === "nao_compareceu" &&
                      v.data_visita >= cutoff7d
                    ) return true;
                    return false;
                  });

                  if (visita) {
                    // 3) Classificar intenção — id → title → texto livre
                    const norm = (s: string) =>
                      (s || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
                    const bId = norm(buttonId || "");
                    const bTitle = norm(buttonTitle || "");
                    const txt = norm(mensagemTexto || "");

                    const isConfirm =
                      /confirm/.test(bId) ||
                      /confirm/.test(bTitle) ||
                      (isTextResponse &&
                        txt.length <= 60 &&
                        /^(sim|confirmo|confirmado|ok|👍|✅|🙏|s)\b/.test(txt));

                    const isReagendar =
                      /reagend|remarc/.test(bId) || /reagend|remarc/.test(bTitle);

                    const isSemInteresse =
                      /sem[_. ]?interess|nao[_. ]?tenho[_. ]?interess|desist/.test(bId) ||
                      /sem[_. ]?interess|nao[_. ]?tenho[_. ]?interess|desist/.test(bTitle);

                    const respostaTextoNovo = buttonTitle || buttonId || mensagemTexto || "";
                    const jaRespondeu = !!visita.resposta_at;
                    const resposta_texto_final = jaRespondeu
                      ? `${visita.resposta_texto || ""}\n[${new Date().toISOString()}] ${respostaTextoNovo}`.slice(0, 2000)
                      : respostaTextoNovo.slice(0, 2000);
                    const resposta_at_patch = jaRespondeu
                      ? {}
                      : { resposta_at: new Date().toISOString() };

                    if (isConfirm) {
                      // Idempotente: só efetiva se ainda não estava confirmada
                      if (visita.confirmacao_status !== "confirmado") {
                        await supabase
                          .from("visitas")
                          .update({
                            status: "confirmada",
                            confirmacao_status: "confirmado",
                            confirmed_at: new Date().toISOString(),
                            resposta_texto: resposta_texto_final,
                            ...resposta_at_patch,
                          })
                          .eq("id", visita.id);

                        // Notifica SÓ o corretor (caminho feliz — gerente não recebe)
                        if (visita.corretor_id) {
                          await supabase.from("notifications").insert({
                            user_id: visita.corretor_id,
                            tipo: "visita_confirmada_pelo_lead",
                            categoria: "visita",
                            titulo: "Lead confirmou visita",
                            mensagem: `${leadMatch.nome || visita.nome_cliente} confirmou a visita de ${visita.data_visita} ao ${visita.empreendimento || "empreendimento"}.`,
                            dados: { visita_id: visita.id, pipeline_lead_id: leadMatch.id },
                          });
                        }
                        console.log(`✅ Visita confirmada pelo lead: visita=${visita.id} lead=${leadMatch.id}`);
                      } else {
                        // Já confirmada: só append no histórico da resposta, sem re-notificar
                        await supabase
                          .from("visitas")
                          .update({ resposta_texto: resposta_texto_final })
                          .eq("id", visita.id);
                      }
                      continue;
                    }

                    if (isReagendar) {
                      await supabase
                        .from("visitas")
                        .update({
                          confirmacao_status: "pediu_remarcar",
                          resposta_texto: resposta_texto_final,
                          ...resposta_at_patch,
                        })
                        .eq("id", visita.id);

                      // Tarefa para o corretor remarcar (vencimento hoje +2h)
                      if (visita.corretor_id) {
                        const dueAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
                        await supabase.from("pipeline_tarefas").insert({
                          pipeline_lead_id: leadMatch.id,
                          corretor_id: visita.corretor_id,
                          tipo: "marcar_visita",
                          titulo: "Remarcar visita: lead pediu novo horário",
                          descricao: `Lead respondeu pedindo reagendamento da visita de ${visita.data_visita}${visita.hora_visita ? " " + visita.hora_visita : ""} ao ${visita.empreendimento || "empreendimento"}. Contate para alinhar novo horário.`,
                          data_vencimento: dueAt,
                          status: "pendente",
                        });

                        await supabase.from("notifications").insert({
                          user_id: visita.corretor_id,
                          tipo: "visita_pedido_remarcar",
                          categoria: "visita",
                          titulo: "Lead pediu para reagendar visita",
                          mensagem: `${leadMatch.nome || visita.nome_cliente} pediu para remarcar a visita ao ${visita.empreendimento || "empreendimento"}.`,
                          dados: { visita_id: visita.id, pipeline_lead_id: leadMatch.id },
                        });
                      }
                      // Gerente RECEBE (é exceção)
                      if (visita.gerente_id) {
                        await supabase.from("notifications").insert({
                          user_id: visita.gerente_id,
                          tipo: "visita_pedido_remarcar",
                          categoria: "visita",
                          titulo: "Lead pediu para reagendar visita",
                          mensagem: `${leadMatch.nome || visita.nome_cliente} pediu remarcação (visita ${visita.data_visita}, corretor será notificado).`,
                          dados: { visita_id: visita.id, pipeline_lead_id: leadMatch.id },
                        });
                      }
                      console.log(`🔄 Lead pediu remarcar: visita=${visita.id}`);
                      continue;
                    }

                    if (isSemInteresse) {
                      await supabase
                        .from("visitas")
                        .update({
                          resposta_texto: resposta_texto_final,
                          ...resposta_at_patch,
                        })
                        .eq("id", visita.id);
                      // Histórico apenas — sem notificação, sem tarefa, sem movimentar lead
                      await supabase.from("pipeline_historico").insert({
                        pipeline_lead_id: leadMatch.id,
                        tipo: "visita_sem_interesse_pos_no_show",
                        descricao: `Lead respondeu "Não tenho interesse" ao template pós-visita (visita ${visita.data_visita}).`,
                      }).then(() => {}, () => {});
                      console.log(`🚫 Lead respondeu Sem Interesse: visita=${visita.id}`);
                      continue;
                    }

                    // Texto livre não classificado — notifica corretor tratar manual
                    await supabase
                      .from("visitas")
                      .update({
                        resposta_texto: resposta_texto_final,
                        ...resposta_at_patch,
                      })
                      .eq("id", visita.id);
                    if (visita.corretor_id) {
                      await supabase.from("notifications").insert({
                        user_id: visita.corretor_id,
                        tipo: "visita_resposta_manual",
                        categoria: "visita",
                        titulo: "Lead respondeu sobre a visita (tratar)",
                        mensagem: `${leadMatch.nome || visita.nome_cliente}: "${(respostaTextoNovo || "").slice(0, 120)}"`,
                        dados: { visita_id: visita.id, pipeline_lead_id: leadMatch.id },
                      });
                    }
                    console.log(`✉️ Resposta manual sobre visita: visita=${visita.id}`);
                    continue;
                  }
                }
              }
            } catch (e) {
              console.error("Confirmação de Visita branch error", e);
              // não interrompe — deixa os ramos seguintes tentarem
            }

            let vaDispatch: { id: string; pipeline_lead_id: string; phone: string | null } | null = null;

            if (repliedToWamid) {
              const { data } = await supabase
                .from("visita_amanha_disparos")
                .select("id, pipeline_lead_id, phone")
                .eq("wamid", repliedToWamid)
                .maybeSingle();
              if (data) vaDispatch = data;
            }

            // Fallback por telefone se não achou via wamid (e a mensagem tem cara de resposta ao template)
            if (!vaDispatch && (isButtonReply || isTextResponse)) {
              const last8 = (from || "").replace(/\D/g, "").slice(-8);
              if (last8.length === 8) {
                const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
                const { data } = await supabase
                  .from("visita_amanha_disparos")
                  .select("id, pipeline_lead_id, phone, sent_at")
                  .ilike("phone", `%${last8}`)
                  .eq("status", "sent")
                  .gte("sent_at", cutoff)
                  .order("sent_at", { ascending: false })
                  .limit(1)
                  .maybeSingle();
                if (data) {
                  vaDispatch = { id: data.id, pipeline_lead_id: data.pipeline_lead_id, phone: data.phone };
                  console.log(`📅 Visita Amanhã: match por TELEFONE (last8=${last8}) lead=${data.pipeline_lead_id}`);
                }
              }
            }

            if (vaDispatch) {
              let vaResp: "sim" | "nao" | null = null;
              if (buttonId || buttonTitle) {
                if (/sim|yes|quero/i.test(buttonId || "") || /sim|quero/i.test(buttonTitle)) vaResp = "sim";
                else if (/nao|não|no|agora/i.test(buttonId || "") || /n[aã]o|agora/i.test(buttonTitle)) vaResp = "nao";
              } else if (mensagemTexto) {
                const t = mensagemTexto.trim().toLowerCase();
                if (/^(sim|quero|claro|👍|✅|s)\b/.test(t)) vaResp = "sim";
                else if (/^(n[aã]o|agora\s*n|n\.?$)/.test(t) && t.length < 60) vaResp = "nao";
              }

              // Buscar status atual para NÃO sobrescrever resposta SIM já registrada
              const { data: currentDispatch } = await supabase
                .from("visita_amanha_disparos")
                .select("status")
                .eq("id", vaDispatch.id)
                .maybeSingle();
              const currentStatus = currentDispatch?.status;

              // Regra: SIM sempre vence. NÃO só registra se ainda está em 'sent' ou 'outro'.
              // Qualquer outra coisa só registra se ainda está em 'sent'.
              const shouldUpdate =
                vaResp === "sim" ||
                (vaResp === "nao" && (currentStatus === "sent" || currentStatus === "outro")) ||
                (!vaResp && currentStatus === "sent");

              if (!shouldUpdate) {
                console.log(`📅 Visita Amanhã: SKIP update (current=${currentStatus}, novo=${vaResp || "outro"}) — SIM preservado.`);
                continue;
              }

              await supabase.from("visita_amanha_disparos").update({
                status: vaResp || "outro",
                resposta_at: new Date().toISOString(),
              }).eq("id", vaDispatch.id);

              await supabase.from("pipeline_leads").update({
                visita_amanha_resposta: vaResp,
              }).eq("id", vaDispatch.pipeline_lead_id);

              // Busca dados do lead para notificação + atividade
              const { data: leadData } = await supabase
                .from("pipeline_leads")
                .select("id, nome, corretor_id")
                .eq("id", vaDispatch.pipeline_lead_id)
                .maybeSingle();

              if (vaResp === "sim" && leadData) {
                await supabase.from("pipeline_atividades").insert({
                  pipeline_lead_id: leadData.id,
                  tipo: "sistema",
                  titulo: "🔥 Cliente quer visitar AMANHÃ",
                  descricao: `Cliente respondeu SIM ao convite de visita amanhã via WhatsApp. Entre em contato para confirmar o horário.`,
                  data: new Date().toISOString().slice(0, 10),
                  status: "pendente",
                  prioridade: "alta",
                });

                if (leadData.corretor_id) {
                  const { data: prof } = await supabase
                    .from("profiles")
                    .select("user_id")
                    .eq("id", leadData.corretor_id)
                    .maybeSingle();
                  const targetUserId = prof?.user_id || leadData.corretor_id;

                  await supabase.from("notifications").insert({
                    user_id: targetUserId,
                    tipo: "visita_amanha_sim",
                    categoria: "lead",
                    titulo: "🔥 Visita amanhã!",
                    mensagem: `${leadData.nome} quer visitar amanhã. Entre em contato para marcar o horário.`,
                    dados: { pipeline_lead_id: leadData.id, lead_nome: leadData.nome },
                  });

                  try {
                    await supabase.functions.invoke("send-push", {
                      body: {
                        user_id: targetUserId,
                        title: "🔥 Visita amanhã!",
                        body: `${leadData.nome} quer visitar amanhã.`,
                        url: `/pipeline?lead=${leadData.id}`,
                      },
                    });
                  } catch (e) {
                    console.error("send-push visita_amanha error:", e);
                  }
                }
              } else if (vaResp === "nao" && leadData) {
                await supabase.from("pipeline_atividades").insert({
                  pipeline_lead_id: leadData.id,
                  tipo: "sistema",
                  titulo: "❌ Cliente não pode visitar amanhã",
                  descricao: `Cliente respondeu "Agora não" ao convite de visita amanhã via WhatsApp. Lead permanece na etapa atual.`,
                  data: new Date().toISOString().slice(0, 10),
                  status: "concluida",
                });
              }

              console.log(`📅 Visita Amanhã: lead ${vaDispatch.pipeline_lead_id} → ${vaResp || "outro"}`);
              continue;
            }

            if (repliedToWamid) {
              const { data: metaDispatch } = await supabase
                .from("reengajamento_meta_disparos")
                .select("id, lead_id, run_id, audience_source, template_name")
                .eq("wamid", repliedToWamid)
                .maybeSingle();

              if (metaDispatch) {
                // Classifica botão ou texto
                let buttonResp: "sim" | "nao" | null = null;
                if (buttonId) {
                  if (/sim|yes/i.test(buttonId) || /sim|quero/i.test(buttonTitle)) buttonResp = "sim";
                  else if (/nao|não|no/i.test(buttonId) || /n[aã]o/i.test(buttonTitle)) buttonResp = "nao";
                } else if (mensagemTexto) {
                  const t = mensagemTexto.trim().toLowerCase();
                  if (/^(sim|quero|claro|👍|✅|🙏|s)\b/.test(t)) buttonResp = "sim";
                  else if (/^(n[aã]o|n\.?$|j[aá]\s*comprei|stop|cancela|para)/.test(t) && t.length < 60) buttonResp = "nao";
                }

                await supabase.from("reengajamento_meta_disparos").update({
                  status: "responded",
                  responded_at: new Date().toISOString(),
                  button_response: buttonResp,
                  response_text: mensagemTexto.slice(0, 1000),
                }).eq("id", metaDispatch.id);

                const { data: currentLead } = await supabase
                  .from("pipeline_leads")
                  .select("id, nome, corretor_id, reengajamento_status, reativado_por_nutricao")
                  .eq("id", metaDispatch.lead_id)
                  .maybeSingle();

                const alreadyReactivated = !!currentLead?.reativado_por_nutricao
                  || currentLead?.reengajamento_status === "respondeu_sim"
                  || currentLead?.reengajamento_status === "respondeu_sim_wave2";
                if (alreadyReactivated) {
                  console.log(`ℹ️ Ignorando reclassificação tardia do lead ${metaDispatch.lead_id} após reativação`);
                  continue;
                }

                // Detecta se a resposta é à 2ª onda (status enviado_wave2)
                const isWave2 = currentLead?.reengajamento_status === "enviado_wave2";
                const statusNao = isWave2 ? "respondeu_nao_wave2" : "respondeu_nao";
                const statusOutro = isWave2 ? "respondeu_outro_wave2" : "respondeu_outro";

                await supabase.from("reengajamento_eventos").insert({
                  lead_id: metaDispatch.lead_id,
                  run_id: metaDispatch.run_id,
                  tipo: buttonResp === "sim" ? (isWave2 ? "classificado_sim_wave2" : "classificado_sim")
                       : buttonResp === "nao" ? (isWave2 ? "classificado_nao_wave2" : "classificado_nao")
                       : (isWave2 ? "classificado_outro_wave2" : "classificado_outro"),
                  detalhe: (buttonId ? `[botão] ${buttonTitle}` : mensagemTexto).slice(0, 500),
                });

                // ── ROTEAMENTO POR ORIGEM DO DISPARO ──
                // descartados / oferta_ativa_lista / legacy → reativa e manda pra roleta
                // pipeline_ativo / visita_amanha → mantém corretor, só notifica
                const audSrc = String(metaDispatch.audience_source || "legacy");
                const isBaseUnica = audSrc === "base_unica";
                const routeToRoleta = audSrc === "descartados" || audSrc === "oferta_ativa_lista" || audSrc === "legacy" || audSrc === "combo" || isBaseUnica;
                const justNotifyCorretor = audSrc === "pipeline_ativo" || audSrc === "visita_amanha";

                // Reativa lead se respondeu SIM E origem permite reengajamento → SEMPRE Fila do CEO
                if (buttonResp === "sim" && routeToRoleta) {
                  const tplName = metaDispatch.template_name || "reengajamento";
                  // ID efetivo do lead no pipeline (pode mudar se a origem for Oferta Ativa / Base Única)
                  let effectiveLeadId = metaDispatch.lead_id;
                  // Quando o lead já está ATIVO no pipeline, respeitamos a exclusividade:
                  // não vai pra Fila do CEO, mantém com o corretor atual.
                  let alreadyActive = false;
                  let activeCorretorId: string | null = currentLead?.corretor_id || null;
                  try {
                    if (isBaseUnica && !currentLead) {
                      // Contato veio da Base Única de Leads (ainda não existe no funil).
                      const { data: baseRes, error: baseErr } = await supabase.rpc("reativar_base_lead_para_fila_ceo", {
                        p_base_lead_id: metaDispatch.lead_id,
                        p_template_name: tplName,
                      });
                      if (baseErr) throw baseErr;
                      const newId = (baseRes as any)?.pipeline_lead_id;
                      if (newId) effectiveLeadId = newId;
                      alreadyActive = !!(baseRes as any)?.already_active;
                      if (alreadyActive) activeCorretorId = (baseRes as any)?.corretor_id || null;
                      console.log(`🔥 Base Única ${metaDispatch.lead_id} → pipeline ${effectiveLeadId} (template=${tplName}) ${alreadyActive ? "JÁ ATIVO — mantido com corretor" : "→ Fila do CEO"}`);
                    } else if (!currentLead) {
                      // Lead não existe no pipeline → veio de uma lista de Oferta Ativa.
                      // A RPC SEMPRE verifica antes se o telefone já existe no pipeline ativo.
                      const { data: oaRes, error: oaErr } = await supabase.rpc("reativar_oferta_ativa_para_fila_ceo", {
                        p_oa_lead_id: metaDispatch.lead_id,
                        p_template_name: tplName,
                      });
                      if (oaErr) throw oaErr;
                      const newId = (oaRes as any)?.pipeline_lead_id;
                      if (newId) effectiveLeadId = newId;
                      alreadyActive = !!(oaRes as any)?.already_active;
                      if (alreadyActive) activeCorretorId = (oaRes as any)?.corretor_id || null;
                      console.log(`🔥 Oferta Ativa lead ${metaDispatch.lead_id} → pipeline ${effectiveLeadId} (template=${tplName}) ${alreadyActive ? "JÁ ATIVO — mantido com corretor" : "→ Fila do CEO"}`);
                    } else {
                      const { data: filaRes, error: filaErr } = await supabase.rpc("reativar_lead_para_fila_ceo", {
                        p_lead_id: metaDispatch.lead_id,
                        p_template_name: tplName,
                      });
                      if (filaErr) throw filaErr;
                      alreadyActive = !!(filaRes as any)?.already_active;
                      if (alreadyActive) activeCorretorId = (filaRes as any)?.corretor_id || activeCorretorId;
                      console.log(`🔥 Lead ${metaDispatch.lead_id} reengajado (template=${tplName}) ${alreadyActive ? "JÁ ATIVO — mantido com corretor" : "→ Fila do CEO"}`);
                    }
                  } catch (e) {
                    console.error("rpc reativar (fila CEO) error:", e);
                  }


                  // Descobre o DONO ATUAL do lead efetivo — independentemente do caminho
                  // que a RPC tomou (já ativo, reativado ou criado). Se houver corretor,
                  // ele SEMPRE é avisado: nunca perde a resposta do cliente.
                  let ownerId: string | null = activeCorretorId;
                  let ownerLeadNome: string = currentLead?.nome || "Lead";
                  try {
                    const { data: effLead } = await supabase
                      .from("pipeline_leads")
                      .select("corretor_id, nome")
                      .eq("id", effectiveLeadId)
                      .maybeSingle();
                    if (effLead) {
                      ownerId = effLead.corretor_id ?? ownerId;
                      ownerLeadNome = effLead.nome || ownerLeadNome;
                    }
                  } catch (e) {
                    console.error("lookup dono do lead efetivo error:", e);
                  }

                  if (ownerId) {
                    try {
                      const { error: notifErr } = await supabase.from("notifications").insert({
                        user_id: ownerId,
                        titulo: `🔥 ${ownerLeadNome} respondeu SIM ao disparo`,
                        mensagem: `Respondeu "${(buttonId ? buttonTitle : mensagemTexto).slice(0, 80)}" ao disparo "${tplName}". O lead continua com você — entre em contato agora!`,
                        tipo: "lead_reengajado",
                        categoria: "leads",
                        dados: { pipeline_lead_id: effectiveLeadId, template: tplName, audience_source: audSrc, route: "pipeline_ativo_keep", url: `/pipeline-leads?lead=${effectiveLeadId}` },
                      });
                      if (notifErr) throw notifErr;
                      await pushReengajado(supabase, ownerId, ownerLeadNome, tplName, effectiveLeadId);
                      console.log(`🔔 Corretor ${ownerId} notificado — lead ${effectiveLeadId} respondeu SIM (origem=${audSrc})`);
                    } catch (e) {
                      console.error("notify corretor dono (SIM) error:", e);
                      try {
                        await supabase.from("ops_events").insert({
                          fn: "whatsapp-webhook",
                          level: "error",
                          category: "notificacao",
                          message: "notificacao_reengajamento_falhou",
                          ctx: { pipeline_lead_id: effectiveLeadId, corretor_id: ownerId, audience_source: audSrc },
                          error_detail: String((e as Error)?.message || e).slice(0, 300),
                        });
                      } catch (_) { /* ops_events é best-effort */ }
                    }
                  }

                  await registrarMensagemEnviadaNaTimeline(
                    supabase, effectiveLeadId, tplName,
                    buttonId ? buttonTitle : mensagemTexto, ownerLeadNome,
                  );

                  if (alreadyActive) continue;

                  // Atividade na timeline registrando o reengajamento
                  await supabase.from("pipeline_atividades").insert({
                    pipeline_lead_id: effectiveLeadId,
                    tipo: "whatsapp",
                    titulo: `🔥 Lead reengajado pelo template "${tplName}"${ownerId ? " — mantido com o corretor" : " → Fila do CEO"}`,
                    descricao: `Lead respondeu SIM ("${(buttonId ? buttonTitle : mensagemTexto).slice(0, 120)}") ao disparo do template "${tplName}". ${ownerId ? "Corretor atual notificado — atribuição mantida." : "Reativado e enviado para a Fila do CEO para distribuição manual."}`,
                    data: new Date().toISOString().slice(0, 10),
                    status: "concluida",
                  });


                  // Notifica admins/gestores/diretoria sobre lead reengajado na fila.
                  // ATENÇÃO: "ceo" NÃO existe no enum app_role — usar apenas valores válidos,
                  // senão a query inteira falha e ninguém é notificado.
                  if (!ownerId) {
                    try {
                      const { data: admins, error: rolesErr } = await supabase
                        .from("user_roles")
                        .select("user_id")
                        .in("role", ["admin", "gestor", "diretor"]);
                      if (rolesErr) throw rolesErr;
                      for (const a of admins || []) {
                        await supabase.from("notifications").insert({
                          user_id: a.user_id,
                          titulo: `🔥 Lead reengajado na Fila do CEO: ${ownerLeadNome}`,
                          mensagem: `${ownerLeadNome} respondeu SIM ao template "${tplName}" e está na Fila do CEO aguardando distribuição manual.`,
                          tipo: "lead_reengajado",
                          categoria: "leads",
                          dados: { pipeline_lead_id: effectiveLeadId, template: tplName, audience_source: audSrc, route: "fila_ceo" },
                        });
                      }
                    } catch (e) {
                      console.error("notify CEO fila error:", e);
                      try {
                        await supabase.from("ops_events").insert({
                          fn: "whatsapp-webhook",
                          level: "error",
                          category: "notificacao",
                          message: "notificacao_fila_ceo_falhou",
                          ctx: { pipeline_lead_id: effectiveLeadId, audience_source: audSrc },
                          error_detail: String((e as Error)?.message || e).slice(0, 300),
                        });
                      } catch (_) { /* best-effort */ }
                    }
                  }
                  continue;


                } else if (justNotifyCorretor && buttonResp === "nao") {
                  // Pipeline ativo / visita amanhã: NÃO inativa, NÃO arquiva, NÃO troca corretor.
                  // Só registra e avisa o corretor dono para ele decidir o que fazer.
                  const tplName = metaDispatch.template_name || "reengajamento";
                  const leadNome = currentLead?.nome || "Lead";
                  await supabase.from("pipeline_leads").update({
                    reengajamento_status: statusNao,
                  }).eq("id", metaDispatch.lead_id);

                  await supabase.from("pipeline_atividades").insert({
                    pipeline_lead_id: metaDispatch.lead_id,
                    tipo: "whatsapp",
                    titulo: `🚫 Respondeu NÃO ao disparo: ${tplName}`,
                    descricao: `Lead do Pipeline Ativo respondeu NÃO ("${(buttonId ? buttonTitle : mensagemTexto).slice(0, 120)}") ao template "${tplName}". Lead mantido com o corretor atual, na mesma etapa — sem descarte automático.`,
                    data: new Date().toISOString().slice(0, 10),
                    status: "concluida",
                    responsavel_id: currentLead?.corretor_id || null,
                  });

                  console.log(`🚫 Lead ${metaDispatch.lead_id} (origem=${audSrc}) respondeu NÃO — mantido com o corretor, sem descarte`);
                  continue;
                } else if (justNotifyCorretor && (buttonResp === "sim" || (!buttonResp && isPositiveIntent(mensagemTexto)))) {
                  // Pipeline ativo / visita amanhã — não move stage, não chama roleta. Só marca interesse + notifica corretor atual.
                  await supabase.from("pipeline_leads").update({
                    reengajamento_status: isWave2 ? "respondeu_sim_wave2" : "respondeu_sim",
                  }).eq("id", metaDispatch.lead_id);
                  await registrarMensagemEnviadaNaTimeline(
                    supabase, metaDispatch.lead_id, metaDispatch.template_name || "reengajamento",
                    buttonId ? buttonTitle : mensagemTexto, currentLead?.nome || null,
                  );

                  const leadNome = currentLead?.nome || "Lead";
                  const tplName = metaDispatch.template_name || "reengajamento";
                  await supabase.from("pipeline_atividades").insert({
                    pipeline_lead_id: metaDispatch.lead_id,
                    tipo: "whatsapp",
                    titulo: `🔥 Interesse confirmado — Disparo: ${tplName}`,
                    descricao: `Lead respondeu com interesse ("${(buttonId ? buttonTitle : mensagemTexto).slice(0, 120)}") ao template "${tplName}" enviado para o Pipeline Ativo. Manter atribuição atual e entrar em contato imediato.`,
                    data: new Date().toISOString().slice(0, 10),
                    status: "concluida",
                    responsavel_id: currentLead?.corretor_id || null,
                  });

                  if (currentLead?.corretor_id) {
                    await supabase.from("notifications").insert({
                      user_id: currentLead.corretor_id,
                      titulo: `🔥 ${leadNome} demonstrou interesse no disparo`,
                      mensagem: `Respondeu "${(buttonId ? buttonTitle : mensagemTexto).slice(0, 80)}" ao disparo "${tplName}". O lead continua com você — entre em contato agora!`,
                      tipo: "lead_reengajado",
                      categoria: "leads",
                      dados: { pipeline_lead_id: metaDispatch.lead_id, template: tplName, audience_source: audSrc, route: "pipeline_ativo_keep", url: `/pipeline-leads?lead=${metaDispatch.lead_id}` },
                    });
                    await pushReengajado(supabase, currentLead.corretor_id, leadNome, tplName, metaDispatch.lead_id);
                  }
                  console.log(`🔥 Lead ${metaDispatch.lead_id} (origem=${audSrc}) respondeu SIM — mantido com corretor atual, sem roleta`);
                  continue;
                } else if (buttonResp === "nao") {
                  // Base Única: contato ainda não é lead do funil → opt-out na base e encerra.
                  if (isBaseUnica && !currentLead) {
                    await supabase.from("base_leads").update({
                      opt_out: true,
                      opt_out_motivo: `Respondeu NÃO ao template "${metaDispatch.template_name || "reengajamento"}" em ${new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}`,
                      updated_at: new Date().toISOString(),
                    }).eq("id", metaDispatch.lead_id);
                    console.log(`🚫 Base Única ${metaDispatch.lead_id} marcado como opt-out (respondeu NÃO)`);
                    continue;
                  }
                  // INATIVAÇÃO: lead respondeu NÃO → Descarte definitivo, NÃO reativar, NÃO mandar p/ roleta
                  const DESCARTE_STAGE_ID = "1dd66c25-3848-4053-9f66-82e902989b4d";

                  const { data: leadAtual } = await supabase
                    .from("pipeline_leads")
                    .select("motivo_descarte")
                    .eq("id", metaDispatch.lead_id)
                    .maybeSingle();
                  const carimbo = `[Inativado em ${new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}: respondeu NÃO ao reengajamento WhatsApp]`;
                  const novoMotivo = leadAtual?.motivo_descarte
                    ? `${leadAtual.motivo_descarte} ${carimbo}`
                    : `Inativado: respondeu NÃO ao reengajamento WhatsApp`;
                  await supabase.from("pipeline_leads").update({
                    reengajamento_status: statusNao,
                    tipo_descarte: "definitivo",
                    stage_id: DESCARTE_STAGE_ID,
                    motivo_descarte: novoMotivo,
                    stage_changed_at: new Date().toISOString(),
                    conversation_window_until: null,
                    reativado_por_nutricao: false,
                    arquivado: true,
                  }).eq("id", metaDispatch.lead_id);

                  // Cancela qualquer sequência de nutrição/reativação ativa
                  await supabase
                    .from("lead_nurturing_sequences")
                    .update({ status: "cancelado" })
                    .eq("pipeline_lead_id", metaDispatch.lead_id)
                    .eq("status", "pendente");

                  // Marca envios pendentes da campanha como cancelados (evita 2ª onda)
                  await supabase
                    .from("reengajamento_meta_disparos")
                    .update({ status: "canceled" })
                    .eq("lead_id", metaDispatch.lead_id)
                    .eq("status", "queued");

                  await supabase.from("pipeline_atividades").insert({
                    pipeline_lead_id: metaDispatch.lead_id,
                    tipo: "sistema",
                    titulo: "🚫 Lead inativado — respondeu NÃO ao reengajamento",
                    descricao: `Lead respondeu NÃO ("${(buttonId ? buttonTitle : mensagemTexto).slice(0, 120)}") ao template "${metaDispatch.template_name || "reengajamento"}" e foi inativado/arquivado automaticamente. Removido da lista de descartados. Não será enviado para roleta.`,
                    data: new Date().toISOString().slice(0, 10),
                    status: "concluida",
                  });

                  console.log(`🚫 Lead ${metaDispatch.lead_id} inativado (respondeu NÃO ao reengajamento) — pulando reentry/roleta`);
                  // Pula handleExistingLeadReply / handleUnknownReply
                  continue;
                } else {
                  await supabase.from("pipeline_leads").update({
                    reengajamento_status: statusOutro,
                  }).eq("id", metaDispatch.lead_id);
                }
              }
            }

            // ── BLOCO 1+2: Process lead reply with 24h window + oferta ativa re-entry ──
            const sendRecord = updatedSends?.[0];
            const leadId = sendRecord?.pipeline_lead_id;

            if (leadId) {
              // Found via campaign sends → existing pipeline lead
              await handleExistingLeadReply(supabase, supabaseUrl, serviceKey, leadId, from, mensagemTexto, msg, sendRecord, contactName);
            } else {
              // No campaign send found → search pipeline_leads by phone
              await handleUnknownReply(supabase, supabaseUrl, serviceKey, from, mensagemTexto, msg, contactName);
            }
          }
        }
      }

      console.log(`✅ Webhook processed: ${updatedCount} updates`);
      return new Response(
        JSON.stringify({ ok: true, updated: updatedCount }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } catch (err) {
      console.error("❌ Webhook error:", err);
      return new Response(
        JSON.stringify({ ok: true, error: "internal" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  }

  return new Response("Method not allowed", { status: 405, headers: corsHeaders });
});

// ── Handle reply from a known pipeline lead ──
async function handleExistingLeadReply(
  supabase: any, supabaseUrl: string, serviceKey: string,
  leadId: string, from: string, mensagemTexto: string, msg: any,
  sendRecord: any, contactName: string | null
) {
  const { data: lead } = await supabase
    .from("pipeline_leads")
    .select("id, nome, empreendimento, corretor_id, observacoes, reengajamento_status, tipo_descarte, stage_id")
    .eq("id", leadId)
    .maybeSingle();

  if (!lead) return;

  // GUARD: lead inativado por ter respondido NÃO — não reabrir janela, não notificar, não chamar orchestrator
  const DESCARTE_STAGE_ID = "1dd66c25-3848-4053-9f66-82e902989b4d";
  const respondeuNao = lead.reengajamento_status === "respondeu_nao" || lead.reengajamento_status === "respondeu_nao_wave2";
  const inativoDefinitivo = lead.stage_id === DESCARTE_STAGE_ID && lead.tipo_descarte === "definitivo";
  if (respondeuNao || inativoDefinitivo) {
    console.log(`🚫 Ignorando reply de lead inativado ${lead.id} (respondeu NÃO / descarte definitivo)`);
    return;
  }

  const leadNome = lead.nome || "Lead";
  const msgText = mensagemTexto || msg?.type || "mensagem";

  // Set 24h conversation window
  const windowUntil = await setConversationWindow(supabase, lead.id);

  let campanhaLabel = "WhatsApp";
  if (sendRecord?.batch_id) {
    const { data: batch } = await supabase
      .from("whatsapp_campaign_batches")
      .select("nome, campanha")
      .eq("id", sendRecord.batch_id)
      .maybeSingle();
    if (batch) campanhaLabel = batch.nome || batch.campanha || "WhatsApp";
  }

  // Notify corretor with 24h window info
  if (lead.corretor_id) {
    await supabase.from("notifications").insert({
      user_id: lead.corretor_id,
      titulo: `🔔 NOVO INTERESSE: MENSAGEM WHATSAPP ${campanhaLabel.toUpperCase()}`,
      mensagem: `${leadNome} respondeu à campanha "${campanhaLabel}". Mensagem: "${msgText.slice(0, 100)}". ✅ Janela 24h aberta — pode enviar mensagem livre até ${new Date(windowUntil).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}. Entre em contato agora!`,
      tipo: "lead_reengajado",
      categoria: "leads",
      dados: { pipeline_lead_id: lead.id, campanha: campanhaLabel, tipo_interesse: "whatsapp_reply", janela_24h: windowUntil },
    });
    console.log(`📩 Corretor ${lead.corretor_id} notified about reply from ${leadNome} (24h window open)`);
  }

  // Timeline entry
  await supabase.from("pipeline_atividades").insert({
    pipeline_lead_id: lead.id,
    tipo: "whatsapp",
    titulo: `📩 Resposta WhatsApp — ${campanhaLabel}`,
    descricao: `Lead respondeu à campanha "${campanhaLabel}": "${msgText.slice(0, 200)}". Janela 24h aberta.`,
    data: new Date().toISOString().slice(0, 10),
    status: "concluida",
    responsavel_id: lead.corretor_id || null,
  });

  // Update observacoes
  const newObs = `[${new Date().toISOString().slice(0, 16)}] 📩 Resposta WhatsApp (${campanhaLabel}): "${msgText.slice(0, 200)}" | ✅ Janela 24h aberta`;
  const mergedObs = lead.observacoes ? `${lead.observacoes}\n---\n${newObs}` : newObs;
  await supabase.from("pipeline_leads").update({ observacoes: mergedObs }).eq("id", lead.id);

  // Notify orchestrator
  notifyOrchestrator(supabaseUrl, serviceKey, "whatsapp_respondeu", lead.id, "whatsapp", { campanha: campanhaLabel });
}

// ── Handle reply from unknown sender — search pipeline_leads, then oferta_ativa ──
async function handleUnknownReply(
  supabase: any, supabaseUrl: string, serviceKey: string,
  from: string, mensagemTexto: string, msg: any, contactName: string | null
) {
  const msgText = mensagemTexto || msg?.type || "mensagem";
  // Empreendimento derivado do disparo de reengajamento respondido (ex.: Lake Baikal)
  const reengEmp = await resolveReengEmpreendimento(supabase, msg?.context?.id || null, from);

  // 1. Search pipeline_leads by normalized phone (últimos 8 dígitos cobre variações de DDI/DDD/9)
  const fromDigits = (from || "").replace(/\D/g, "");
  const last8 = fromDigits.slice(-8);
  const last10 = fromDigits.slice(-10);
  const { data: existingLeads } = await supabase
    .from("pipeline_leads")
    .select("id, nome, corretor_id, empreendimento, reengajamento_status, tipo_descarte, stage_id")
    .or(`telefone.eq.${from},telefone.ilike.%${last10}%,telefone.ilike.%${last8}%`)
    .limit(1);

  if (existingLeads && existingLeads.length > 0) {
    const lead = existingLeads[0];

    // GUARD: lead inativado por NÃO no reengajamento — não reabrir janela, não notificar, não chamar orchestrator
    const DESCARTE_STAGE_ID = "1dd66c25-3848-4053-9f66-82e902989b4d";
    const respondeuNao = lead.reengajamento_status === "respondeu_nao" || lead.reengajamento_status === "respondeu_nao_wave2";
    const inativoDefinitivo = lead.stage_id === DESCARTE_STAGE_ID && lead.tipo_descarte === "definitivo";
    if (respondeuNao || inativoDefinitivo) {
      console.log(`🚫 Ignorando reply espontâneo de lead inativado ${lead.id}`);
      return;
    }

    // Found in pipeline → set window (sem notificar corretor)
    // Removido: notificação "respondeu WhatsApp" gerava falsos positivos
    // (auto-respostas de WhatsApp Business eram interpretadas como lead reengajado).
    // O registro fica na timeline/observações do lead, sem push ao corretor.
    const windowUntil = await setConversationWindow(supabase, lead.id);


    await supabase.from("pipeline_atividades").insert({
      pipeline_lead_id: lead.id,
      tipo: "whatsapp",
      titulo: `📩 Resposta WhatsApp espontânea`,
      descricao: `Lead respondeu: "${msgText.slice(0, 200)}". Janela 24h aberta.`,
      data: new Date().toISOString().slice(0, 10),
      status: "concluida",
      responsavel_id: lead.corretor_id || null,
    });

    // Resposta "solta" (sem casar com o wamid do disparo): se este lead recebeu um disparo
    // de PIPELINE ATIVO nas últimas 72h e a resposta indica interesse, avisa o corretor dono.
    // Nunca troca de corretor, nunca muda etapa, nunca chama roleta.
    try {
      if (lead.corretor_id && isPositiveIntent(msgText)) {
        const desde = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
        const { data: dispPA } = await supabase
          .from("reengajamento_meta_disparos")
          .select("id, template_name, sent_at")
          .eq("lead_id", lead.id)
          .eq("audience_source", "pipeline_ativo")
          .gte("sent_at", desde)
          .order("sent_at", { ascending: false })
          .limit(1);
        const disparo = dispPA?.[0];
        if (disparo) {
          const tplName = disparo.template_name || "reengajamento";
          await supabase.from("notifications").insert({
            user_id: lead.corretor_id,
            titulo: `🔥 ${lead.nome || "Lead"} demonstrou interesse no disparo`,
            mensagem: `Respondeu "${msgText.slice(0, 80)}" ao disparo "${tplName}". O lead continua com você — entre em contato agora!`,
            tipo: "lead_reengajado",
            categoria: "leads",
            dados: { pipeline_lead_id: lead.id, template: tplName, audience_source: "pipeline_ativo", route: "pipeline_ativo_keep" },
          });
          console.log(`🔔 Resposta solta de ${lead.id} casada com disparo pipeline_ativo — corretor notificado`);
        }
      }
    } catch (e) {
      console.error("notify corretor (resposta solta pipeline_ativo) error:", e);
    }



    // Log + AI reply for existing lead without campaign send
    await logWhatsAppEntry(supabase, {
      telefone: from,
      nome_contato: contactName,
      mensagem_recebida: msgText,
      tipo_mensagem: "texto",
      filtro_resultado: "aprovado",
      lead_id: lead.id,
      corretor_nome: null,
      status: "lead_criado",
    });

    // If lead has no ai_replied yet and no active conversation window, call AI
    const { data: leadDetail } = await supabase
      .from("pipeline_leads")
      .select("ai_replied, conversation_window_until")
      .eq("id", lead.id)
      .maybeSingle();

    const hasActiveWindow = leadDetail?.conversation_window_until && new Date(leadDetail.conversation_window_until) > new Date();
    if (!leadDetail?.ai_replied && !hasActiveWindow) {
      callAIReply(supabaseUrl, serviceKey, from, contactName || "", msgText, lead.id, "texto");
    }

    notifyOrchestrator(supabaseUrl, serviceKey, "whatsapp_respondeu", lead.id, "whatsapp", { campanha: "Reengajamento WhatsApp" });
    console.log(`📩 Found existing lead ${lead.id} by phone, 24h window set`);
    return;
  }

  // 2. Search oferta_ativa_leads by phone
  const { data: ofertaLeads } = await supabase
    .from("oferta_ativa_leads")
    .select("id, nome, telefone, email, empreendimento, segmento_id")
    .or(`telefone.eq.${from},telefone.like.%${from.slice(-10)}%`)
    .limit(1);

  if (ofertaLeads && ofertaLeads.length > 0) {
    const oaLead = ofertaLeads[0];

    // GATE: só reativa/cria pipeline se houver intenção positiva clara.
    // Resposta negativa → marca sem_interesse na oferta_ativa_leads e encerra.
    // Resposta neutra/conversa → apenas log + AI reply, sem criar lead.
    if (isNegativeIntent(msgText)) {
      console.log(`🚫 OA lead ${oaLead.id} respondeu NÃO — marcando sem_interesse, sem criar pipeline lead`);
      await supabase.from("oferta_ativa_leads")
        .update({ status_recuperacao: "sem_interesse", updated_at: new Date().toISOString() })
        .eq("id", oaLead.id);
      await logWhatsAppEntry(supabase, {
        telefone: from, nome_contato: contactName, mensagem_recebida: msgText,
        tipo_mensagem: "texto", filtro_resultado: "negado_intencao_negativa",
        lead_id: null, corretor_nome: null, status: "ignorado_resposta_negativa",
      });
      return;
    }
    if (!isPositiveIntent(msgText)) {
      console.log(`⏸️ OA lead ${oaLead.id} respondeu sem intenção clara — não cria pipeline lead`);
      await logWhatsAppEntry(supabase, {
        telefone: from, nome_contato: contactName, mensagem_recebida: msgText,
        tipo_mensagem: "texto", filtro_resultado: "ignorado_intencao_neutra",
        lead_id: null, corretor_nome: null, status: "ignorado_neutro",
      });
      return;
    }

    console.log(`🔄 Lead from Oferta Ativa responding SIM: ${oaLead.nome} — creating pipeline lead and distributing`);

    // Get first active stage for the segment
    const { data: firstStage } = await supabase
      .from("pipeline_stages")
      .select("id")
      .eq("tipo", "novo")
      .order("ordem", { ascending: true })
      .limit(1)
      .maybeSingle();

    // Create new pipeline_lead
    const { data: newLead, error: createErr } = await supabase
      .from("pipeline_leads")
      .insert({
        nome: oaLead.nome || contactName || "Lead Reativado",
        telefone: oaLead.telefone || from,
        email: oaLead.email || null,
        empreendimento: oaLead.empreendimento || reengEmp || null,
        segmento_id: oaLead.segmento_id || null,
        origem: "Reengajamento (Nutrição)",
        reativado_por_nutricao: true,
        reativado_em: new Date().toISOString(),
        stage_id: firstStage?.id || null,
        stage_changed_at: new Date().toISOString(),
        conversation_window_until: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        observacoes: `🔄 Lead reativado via nutrição WhatsApp. Respondeu: "${msgText.slice(0, 200)}"`,
      })
      .select("id")
      .single();

    if (createErr) {
      console.error("Error creating pipeline lead from oferta ativa:", createErr.message);
      return;
    }

    // Timeline entry
    await supabase.from("pipeline_atividades").insert({
      pipeline_lead_id: newLead.id,
      tipo: "nurturing_sequencia",
      titulo: `🔄 Lead reativado pela nutrição`,
      descricao: `Lead da Oferta Ativa respondeu WhatsApp: "${msgText.slice(0, 200)}". Enviado para roleta de distribuição.`,
      data: new Date().toISOString().slice(0, 10),
      status: "concluida",
    });

    // Distribute via roleta
    await distributeViroleta(supabaseUrl, serviceKey, newLead.id);

    // AI reply for reactivated lead
    callAIReply(supabaseUrl, serviceKey, from, contactName || oaLead.nome || "", msgText, newLead.id, "texto");

    // Notify orchestrator
    notifyOrchestrator(supabaseUrl, serviceKey, "whatsapp_respondeu", newLead.id, "whatsapp", { campanha: "Reengajamento Oferta Ativa" });
    return;
  }

  // 3. Not found anywhere → SÓ cria lead se houver intenção positiva clara.
  // GUARD reforçado: intenção negativa explícita sempre bloqueia (evita "não tenho interesse" virar lead novo).
  if (isNegativeIntent(msgText) || !isPositiveIntent(msgText)) {
    const negativo = isNegativeIntent(msgText);
    console.log(`🚫 Unknown sender ${from} ${negativo ? "intenção NEGATIVA" : "sem intenção positiva"} — não cria lead. Texto: "${msgText.slice(0, 80)}"`);
    await logWhatsAppEntry(supabase, {
      telefone: from, nome_contato: contactName, mensagem_recebida: msgText,
      tipo_mensagem: "texto",
      filtro_resultado: negativo ? "negado_intencao_negativa" : "ignorado_intencao_neutra",
      lead_id: null, corretor_nome: null,
      status: negativo ? "ignorado_resposta_negativa" : "ignorado_neutro",
    });
    return;
  }

  console.log(`🆕 Unknown sender ${from} respondeu com intenção positiva — creating new lead and distributing`);

  const { data: firstStage } = await supabase
    .from("pipeline_stages")
    .select("id")
    .eq("tipo", "novo")
    .order("ordem", { ascending: true })
    .limit(1)
    .maybeSingle();

  const nowIso = new Date().toISOString();
  const { data: newLead, error: createErr } = await supabase
    .from("pipeline_leads")
    .insert({
      nome: contactName || "Lead WhatsApp",
      telefone: from,
      empreendimento: reengEmp || null,
      origem: "Reengajamento (Nutrição)",
      reativado_por_nutricao: true,
      reativado_em: nowIso,
      stage_id: firstStage?.id || null,
      stage_changed_at: nowIso,
      conversation_window_until: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      observacoes: `🔄 Lead reativado via reengajamento WhatsApp (remetente novo). Respondeu: "${msgText.slice(0, 200)}"`,
    })
    .select("id")
    .single();

  if (!createErr && newLead) {
    // Resposta "solta" a um disparo recente (7 dias, casada pelos 8 últimos dígitos):
    // amarra produto e grava a mensagem enviada + resposta na história.
    try {
      const desde7 = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { data: disps } = await supabase
        .from("reengajamento_meta_disparos")
        .select("id, template_name, responded_at")
        .ilike("phone", `%${last8}%`)
        .gte("sent_at", desde7)
        .order("sent_at", { ascending: false })
        .limit(1);
      const disp = disps?.[0];
      const tipoRespInicial: "botão" | "texto" = msg?.type === "button" || msg?.type === "interactive" ? "botão" : "texto";
      if (disp?.template_name) {
        const emp = empreendimentoFromTemplate(disp.template_name);
        const declarado = interesseDeclarado(msgText, emp, tipoRespInicial);
        if (declarado) {
          await supabase.from("pipeline_leads").update({ campanha: declarado, empreendimento: declarado }).eq("id", newLead.id);
        } else if (emp) {
          await supabase.from("pipeline_leads").update({ campanha: emp, empreendimento: emp }).eq("id", newLead.id);
        }
        if (!disp.responded_at) {
          await supabase.from("reengajamento_meta_disparos")
            .update({ responded_at: nowIso, response_text: msgText.slice(0, 500) }).eq("id", disp.id);
        }
        await registrarMensagemEnviadaNaTimeline(supabase, newLead.id, disp.template_name, msgText, contactName);
      }

      // Sem disparo registrado: recorre ao cadastro na Base Única (telefone com ou sem o 9).
      let origemTexto = disp?.template_name ? `disparo "${disp.template_name}"` : "";
      if (!disp?.template_name) {
        const { data: base } = await supabase
          .from("base_leads")
          .select("empreendimento_texto, primeiro_formulario, ultimo_formulario")
          .eq("telefone_key", last8)
          .order("ultima_conversao_em", { ascending: false })
          .limit(1)
          .maybeSingle();
        const empBase = base?.empreendimento_texto || null;
        const formBase = base?.ultimo_formulario || base?.primeiro_formulario || null;
        if (empBase || formBase) {
          const upd: Record<string, unknown> = { origem_detalhe: `Base Única: ${formBase || empBase}` };
          const declaradoBase = interesseDeclarado(msgText, empBase, tipoRespInicial);
          if (declaradoBase) { upd.empreendimento = declaradoBase; upd.campanha = declaradoBase; }
          else if (!reengEmp && empBase) { upd.empreendimento = empBase; upd.campanha = empBase; }
          await supabase.from("pipeline_leads").update(upd).eq("id", newLead.id);
          origemTexto = `cadastro na Base Única (${formBase || empBase})`;
        }
      }

      const tipoResp = msg?.type === "button" || msg?.type === "interactive" ? "botão" : "texto";
      await supabase.from("pipeline_atividades").insert({
        pipeline_lead_id: newLead.id,
        tipo: "nurturing_sequencia",
        titulo: `💬 Respondeu no WhatsApp (${tipoResp}): "${msgText.slice(0, 80)}"`,
        descricao: disp?.template_name
          ? `Resposta ao disparo "${disp.template_name}".`
          : `A mensagem que o cliente respondeu não está registrada no CRM.${origemTexto ? ` Origem identificada pelo ${origemTexto}.` : " Cliente sem cadastro anterior encontrado."}`,
        data: new Date().toISOString().slice(0, 10),
        status: "concluida",
        created_by: "00000000-0000-0000-0000-000000000000",
      });
    } catch (e) {
      console.error("vincular resposta solta ao disparo error:", e);
    }

    await distributeViroleta(supabaseUrl, serviceKey, newLead.id);

    // AI reply for new lead
    callAIReply(supabaseUrl, serviceKey, from, contactName || "", msgText, newLead.id, "texto");

    notifyOrchestrator(supabaseUrl, serviceKey, "whatsapp_respondeu", newLead.id, "whatsapp", { campanha: "WhatsApp (remetente novo)" });
  }
}
