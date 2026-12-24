import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { recusarConector } from "../_shared/oauthGuard.ts";

const SITE_URL = Deno.env.get("SITE_SUPABASE_URL") || "https://huigglwvvzuwwyqvpmec.supabase.co";
const SITE_ANON = Deno.env.get("SITE_SUPABASE_ANON_KEY") || "";
const supabaseSiteClient = createClient(SITE_URL, SITE_ANON);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function fetchImovelFromJetimob(apiKey: string, codigo: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const url = `https://api.jetimob.com/webservice/${apiKey}/imoveis/codigo/${codigo}?v=6`;
    const res = await fetch(url, { headers: { Accept: "application/json" }, signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const item = data?.result || data?.data || data;
    if (!item || (!item.id && !item.codigo && !item.id_imovel)) return null;

    const imgArr = item.imagens || item.fotos || [];
    const fotos = imgArr.slice(0, 10).map((f: any) => f.link || f.link_thumb || f.url).filter(Boolean);

    return {
      id: item.id_imovel || item.id || codigo,
      codigo: item.codigo || codigo,
      titulo: item.titulo_anuncio || item.titulo || item.descricao_curta || `Imóvel ${codigo}`,
      endereco: item.endereco?.logradouro
        ? `${item.endereco.logradouro}${item.endereco.bairro ? `, ${item.endereco.bairro}` : ""}${item.endereco.cidade ? ` — ${item.endereco.cidade}` : ""}`
        : (item.bairro ? `${item.bairro}${item.cidade ? ` — ${item.cidade}` : ""}` : null),
      bairro: item.endereco?.bairro || item.bairro || null,
      cidade: item.endereco?.cidade || item.cidade || null,
      area: item.area_privativa || item.area_util || item.area_total || item.area || null,
      quartos: item.dormitorios || item.quartos || null,
      suites: item.suites || null,
      vagas: item.garagens || item.vagas || null,
      banheiros: item.banheiros || null,
      valor: item.valor_venda || item.valor || null,
      fotos,
      empreendimento: item.empreendimento?.nome || item.empreendimento || null,
      descricao: item.descricao_curta || item.titulo || null,
      lat: item.endereco?.latitude || item.latitude || null,
      lng: item.endereco?.longitude || item.longitude || null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Map a row from the `properties` table to the same shape as fetchImovelFromJetimob output.
 */
function mapPropertyRow(row: any) {
  const fotos = row.fotos_full?.length ? row.fotos_full : (row.fotos || []);
  return {
    id: row.id || row.codigo,
    codigo: row.codigo,
    titulo: row.titulo || `Imóvel ${row.codigo}`,
    endereco: row.bairro
      ? `${row.bairro}${row.cidade ? ` — ${row.cidade}` : ""}`
      : null,
    bairro: row.bairro || null,
    cidade: row.cidade || null,
    area: row.area_privativa || row.area_total || null,
    quartos: row.dormitorios || null,
    suites: row.suites || null,
    vagas: row.vagas || null,
    banheiros: row.banheiros || null,
    valor: row.valor_venda || null,
    fotos: fotos.slice(0, 10),
    empreendimento: row.empreendimento || null,
    descricao: row.titulo || null,
    lat: row.latitude || null,
    lng: row.longitude || null,
  };
}

/**
 * Map a row from the site `imoveis` table to the same output shape.
 */
function mapSiteImovelRow(row: any) {
  const rawFotos = Array.isArray(row.fotos) ? row.fotos : [];
  const fotos = rawFotos.slice(0, 10).map((f: any) => typeof f === "string" ? f : f?.url || "").filter(Boolean);
  if (!fotos.length && row.foto_principal) fotos.push(row.foto_principal);
  return {
    id: row.jetimob_id || row.id,
    codigo: row.jetimob_id || String(row.id),
    titulo: row.titulo || row.condominio_nome || `Imóvel ${row.jetimob_id || row.id}`,
    endereco: row.bairro ? `${row.bairro}${row.cidade ? ` — ${row.cidade}` : ""}` : null,
    bairro: row.bairro || null,
    cidade: row.cidade || null,
    area: row.area_total || null,
    quartos: row.quartos || null,
    suites: row.suites || null,
    vagas: row.vagas || null,
    banheiros: row.banheiros || null,
    valor: row.preco || null,
    fotos,
    empreendimento: row.condominio_nome || null,
    descricao: row.titulo || null,
    lat: row.latitude || null,
    lng: row.longitude || null,
  };
}

Deno.serve(async (req) => {
  { const __conector = recusarConector(req); if (__conector) return __conector; }
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, serviceKey);

  try {
    const body = await req.json();
    const { action, vitrine_id, imovel_ids } = body;

    const JETIMOB_API_KEY = Deno.env.get("JETIMOB_API_KEY");

    if (action === "get_vitrine") {
      if (!vitrine_id) {
        return jsonResponse({ error: "vitrine_id required" }, 400);
      }

      const { data: vitrine, error } = await supabase
        .from("vitrines")
        .select("*")
        .eq("id", vitrine_id)
        .maybeSingle();

      if (error || !vitrine) {
        return jsonResponse({ error: "Vitrine não encontrada" }, 404);
      }

      if (vitrine.expires_at && new Date(vitrine.expires_at) < new Date()) {
        return jsonResponse({ error: "Vitrine expirada" }, 410);
      }

      // Increment views (non-blocking)
      supabase.from("vitrines")
        .update({ visualizacoes: (vitrine.visualizacoes || 0) + 1 })
        .eq("id", vitrine_id)
        .then(() => {});

      // Get corretor info in parallel with override lookup
      const ids = (vitrine.imovel_ids as string[]) || [];

      const [corretorResult, overrideResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("nome, telefone, avatar_url")
          .eq("user_id", vitrine.created_by)
          .maybeSingle(),
        ids.length > 0
          ? supabase
              .from("empreendimento_overrides")
              .select("nome, diferenciais, plantas, video_url, mapa_url, cor_primaria, landing_titulo, landing_subtitulo, descricao, fotos, bairro, valor_min, valor_max, tipologias, status_obra, previsao_entrega, vagas, area_privativa, dormitorios, suites")
              .in("codigo", ids)
          : Promise.resolve({ data: null }),
      ]);

      const corretor = corretorResult.data;
      const overrideRows = overrideResult.data;

      // Handle Melnick Day and Mega Cyrela vitrines (custom data)
      if ((vitrine.tipo === "melnick_day" || vitrine.tipo === "mega_cyrela") && vitrine.dados_custom) {
        const customData = vitrine.dados_custom as any[];
        const imoveis = customData.map((item: any, idx: number) => ({
          id: idx + 1,
          titulo: item.nome,
          endereco: item.bairro ? `${item.bairro} — Porto Alegre` : null,
          bairro: item.bairro || null,
          cidade: "Porto Alegre",
          area: null, quartos: null, suites: null, vagas: null, banheiros: null,
          valor: item.precoPor ? parseFloat(item.precoPor.replace(/[^0-9.,]/g, "").replace(/\./g, "").replace(",", ".")) : (item.valor ? parseFloat(String(item.valor).replace(/[^0-9.,]/g, "").replace(/\./g, "").replace(",", ".")) : null),
          fotos: item.imagens?.length > 0 ? item.imagens : (item.imagem ? [item.imagem] : []),
          empreendimento: item.nome,
          descricao: item.metragens ? `${item.metragens} · ${item.dorms} · ${item.status}` : [item.tipologia, item.metragem, item.fase].filter(Boolean).join(" · "),
          precoDe: item.precoDe || null, precoPor: item.precoPor || null,
          descontoMax: item.descontoMax || null, status: item.status || item.fase || null,
          metragens: item.metragens || item.metragem || null, dorms: item.dorms || item.tipologia || null,
          condicoes: item.condicoes || null, segmento: item.segmento || item.categoria || null,
        }));

        return jsonResponse({
          vitrine: { id: vitrine.id, titulo: vitrine.titulo, subtitulo: vitrine.subtitulo || null, mensagem: vitrine.mensagem_corretor, created_at: vitrine.created_at, tipo: vitrine.tipo },
          corretor: corretor ? { nome: corretor.nome, telefone: corretor.telefone, avatar_url: corretor.avatar_url } : null,
          imoveis,
        });
      }

      // Build landing data from overrides (only for product_page/anuncio types)
      let landingData: any = null;
      let overrideFotos: string[] = [];
      const isPropertySelection = vitrine.tipo === "property_selection";

      if (overrideRows && overrideRows.length > 0) {
        const ov = overrideRows[0];
        overrideFotos = ov.fotos || [];
        landingData = {
          diferenciais: ov.diferenciais || [],
          plantas: ov.plantas || [],
          video_url: ov.video_url || null,
          mapa_url: ov.mapa_url || null,
          cor_primaria: ov.cor_primaria || "#1e3a5f",
          landing_titulo: ov.landing_titulo || null,
          landing_subtitulo: ov.landing_subtitulo || null,
          descricao: ov.descricao || null,
          fotos: overrideFotos,
          bairro: ov.bairro || null,
          valor_min: ov.valor_min || null,
          valor_max: ov.valor_max || null,
          tipologias: ov.tipologias || [],
          status_obra: ov.status_obra || null,
          previsao_entrega: ov.previsao_entrega || null,
          vagas: ov.vagas || null,
        };
      }

      // For product_page/anuncio with complete override data and single ID → skip API
      const hasCompleteOverride = !isPropertySelection && landingData && overrideFotos.length >= 3 && landingData.descricao && ids.length === 1;
      
      let imoveis: any[] = [];

      if (hasCompleteOverride) {
        const ov = overrideRows![0];
        imoveis = [{
          id: ids[0] || 1,
          codigo: ids[0] || "",
          titulo: ov.landing_titulo || ov.nome || vitrine.titulo,
          endereco: ov.bairro ? `${ov.bairro} — Porto Alegre` : null,
          bairro: ov.bairro || null,
          cidade: "Porto Alegre",
          area: ov.area_privativa || null,
          quartos: ov.dormitorios || null,
          suites: ov.suites || null,
          vagas: ov.vagas || null,
          banheiros: null,
          valor: ov.valor_min || null,
          fotos: overrideFotos,
          empreendimento: ov.nome || vitrine.titulo,
          descricao: ov.descricao || null,
        }];
      } else if (ids.length > 0) {
        // ── PRIMARY: fetch from local `properties` table first ──
        const { data: dbProperties } = await supabase
          .from("properties")
          .select("id, codigo, titulo, bairro, cidade, dormitorios, suites, vagas, banheiros, area_privativa, area_total, valor_venda, fotos, fotos_full, empreendimento, latitude, longitude")
          .in("codigo", ids)
          .eq("ativo", true);

        const foundFromDB: any[] = [];
        const foundCodes = new Set<string>();

        if (dbProperties && dbProperties.length > 0) {
          for (const row of dbProperties) {
            foundFromDB.push(mapPropertyRow(row));
            foundCodes.add(row.codigo);
          }
        }

        // ── FALLBACK 1: site `imoveis` table for codes NOT found in CRM ──
        const missingAfterCRM = ids.filter((id: string) => !foundCodes.has(id));

        const siteResults: any[] = [];
        if (missingAfterCRM.length > 0) {
          try {
            const { data: siteProps } = await supabaseSiteClient
              .from("imoveis")
              .select("id, jetimob_id, titulo, tipo, bairro, cidade, preco, area_total, quartos, suites, vagas, banheiros, fotos, foto_principal, condominio_nome, latitude, longitude")
              .in("jetimob_id", missingAfterCRM)
              .eq("status", "disponivel");
            if (siteProps) {
              for (const row of siteProps) {
                siteResults.push(mapSiteImovelRow(row));
                foundCodes.add(row.jetimob_id || String(row.id));
              }
            }
          } catch (e) {
            console.error("Site imoveis fallback error:", e);
          }
        }

        // ── FALLBACK 2: Jetimob API for codes still missing ──
        const missingIds = ids.filter((id: string) => !foundCodes.has(id));

        let jetimobResults: any[] = [];
        if (JETIMOB_API_KEY && missingIds.length > 0) {
          const results = await Promise.allSettled(
            missingIds.map((id: string) => fetchImovelFromJetimob(JETIMOB_API_KEY, String(id)))
          );
          for (const r of results) {
            if (r.status === "fulfilled" && r.value) {
              jetimobResults.push(r.value);
            }
          }
        }

        // Merge: keep original order from ids array
        const allMap = new Map<string, any>();
        for (const item of foundFromDB) allMap.set(String(item.codigo), item);
        for (const item of siteResults) allMap.set(String(item.codigo), item);
        for (const item of jetimobResults) allMap.set(String(item.codigo), item);

        for (const id of ids) {
          const found = allMap.get(String(id));
          if (found) imoveis.push(found);
        }

        // For single-property vitrines, merge override photos
        if (!isPropertySelection && overrideFotos.length > 0 && imoveis.length > 0) {
          imoveis[0].fotos = [...overrideFotos, ...imoveis[0].fotos.filter((f: string) => !overrideFotos.includes(f))];
        }
      }

      return jsonResponse({
        vitrine: { id: vitrine.id, titulo: vitrine.titulo, subtitulo: vitrine.subtitulo || null, mensagem: vitrine.mensagem_corretor, created_at: vitrine.created_at, tipo: vitrine.tipo },
        corretor: corretor ? { nome: corretor.nome, telefone: corretor.telefone, avatar_url: corretor.avatar_url } : null,
        imoveis,
        landing: landingData,
      });
    }

    if (action === "fetch_imoveis") {
      const authHeader = req.headers.get("authorization");
      if (!authHeader) return jsonResponse({ error: "Unauthorized" }, 401);

      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);
      if (!user) return jsonResponse({ error: "Unauthorized" }, 401);

      if (!imovel_ids?.length) {
        return jsonResponse({ imoveis: [] });
      }

      // Try local DB first
      const { data: dbProps } = await supabase
        .from("properties")
        .select("id, codigo, titulo, area_privativa, area_total, valor_venda, fotos, fotos_full")
        .in("codigo", imovel_ids.slice(0, 20))
        .eq("ativo", true);

      const imoveis: any[] = [];
      const foundCodes = new Set<string>();

      if (dbProps) {
        for (const row of dbProps) {
          const fotos = row.fotos_full?.length ? row.fotos_full : (row.fotos || []);
          imoveis.push({
            id: row.id || row.codigo,
            titulo: row.titulo || `Imóvel ${row.codigo}`,
            foto_thumb: fotos[0] || null,
            area: row.area_privativa || row.area_total || null,
            valor: row.valor_venda || null,
          });
          foundCodes.add(row.codigo);
        }
      }

      // Fallback to Jetimob for missing
      const missing = imovel_ids.slice(0, 20).filter((id: string) => !foundCodes.has(id));
      if (JETIMOB_API_KEY && missing.length > 0) {
        for (const id of missing) {
          const item = await fetchImovelFromJetimob(JETIMOB_API_KEY, String(id));
          if (item) {
            imoveis.push({
              id: item.id,
              titulo: item.titulo,
              foto_thumb: (item.fotos || [])[0] || null,
              area: item.area,
              valor: item.valor,
            });
          }
        }
      }

      return jsonResponse({ imoveis });
    }

    // Track vitrine events (non-blocking analytics)
    if (action === "track_event") {
      const { event_type, imovel_id } = body;

      // ── Validação de payload ──
      const ALLOWED_EVENTS = [
        "view", "favorite", "whatsapp_click", "schedule_click", "compare_open",
        "imovel_view", "share", "filter",
      ];
      if (event_type && !ALLOWED_EVENTS.includes(String(event_type))) {
        return jsonResponse({ ok: true, ignored: true });
      }
      if (body.lead_nome && String(body.lead_nome).length > 80) {
        body.lead_nome = String(body.lead_nome).slice(0, 80);
      }
      if (body.metadata && JSON.stringify(body.metadata).length > 2048) {
        body.metadata = { truncated: true };
      }

      // ── Throttle por (vitrine, IP, tipo): 1 evento / 30s e teto 60/h ──
      if (vitrine_id && event_type) {
        const ipRaw = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
        const ipHash = [...new Uint8Array(
          await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ipRaw)),
        )].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);

        const nowMs = Date.now();
        const { data: recentes } = await supabase
          .from("vitrine_interacoes")
          .select("tipo, created_at, metadata")
          .eq("vitrine_id", vitrine_id)
          .gte("created_at", new Date(nowMs - 3_600_000).toISOString())
          .order("created_at", { ascending: false })
          .limit(200);

        const mine = (recentes ?? []).filter((r: any) => r?.metadata?.ip_hash === ipHash);
        const cooldownHit = mine.some(
          (r: any) => r.tipo === event_type && nowMs - new Date(r.created_at).getTime() < 30_000,
        );
        if (cooldownHit || mine.length >= 60) {
          return jsonResponse({ ok: true, throttled: true });
        }

        // Notificação ao corretor no máximo 1 por vitrine a cada 15 min
        const notifiedRecently = (recentes ?? []).some(
          (r: any) => r?.metadata?.notified === true && nowMs - new Date(r.created_at).getTime() < 900_000,
        );
        body.metadata = { ...(body.metadata || {}), ip_hash: ipHash, notified: !notifiedRecently };
        (body as any).__suppressNotify = notifiedRecently;
      }

      if (vitrine_id && event_type) {

        // Increment WhatsApp clicks counter
        if (event_type === "whatsapp_click") {
          supabase.from("vitrines")
            .select("cliques_whatsapp")
            .eq("id", vitrine_id)
            .maybeSingle()
            .then(({ data: v }) => {
              if (v) {
                supabase.from("vitrines")
                  .update({ cliques_whatsapp: (v.cliques_whatsapp || 0) + 1 })
                  .eq("id", vitrine_id)
                  .then(() => {});
              }
            });
        }

        // Persist interaction
        supabase.from("vitrine_interacoes")
          .insert({
            vitrine_id,
            imovel_id: imovel_id || "general",
            tipo: event_type,
            lead_nome: body.lead_nome || null,
            lead_telefone: body.lead_telefone || null,
            metadata: body.metadata || {},
          })
          .then(() => {});

        // ── Notify orchestrator for vitrine events ──
        if (["favorite", "whatsapp_click", "schedule_click", "compare_open"].includes(event_type)) {
          supabase.from("vitrines")
            .select("pipeline_lead_id")
            .eq("id", vitrine_id)
            .maybeSingle()
            .then(async ({ data: vit }) => {
              if (vit?.pipeline_lead_id) {
                const orchEvent = event_type === "whatsapp_click" || event_type === "schedule_click"
                  ? "imovel_clicado" : "vitrine_visualizada";
                try {
                  await fetch(`${supabaseUrl}/functions/v1/nurturing-orchestrator`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
                    body: JSON.stringify({
                      event_type: orchEvent,
                      pipeline_lead_id: vit.pipeline_lead_id,
                      canal: "vitrine",
                    }),
                  });
                } catch {}
              }
            });
        }

        // Send WhatsApp alert for high-intent events (máx 1 por vitrine / 15 min)
        const HIGH_INTENT = ["favorite", "whatsapp_click", "schedule_click", "compare_open"];
        if (HIGH_INTENT.includes(event_type) && !(body as any).__suppressNotify) {

          supabase.from("vitrines")
            .select("titulo, created_by, lead_nome")
            .eq("id", vitrine_id)
            .maybeSingle()
            .then(async ({ data: vit }) => {
              if (!vit) return;
              const { data: profile } = await supabase
                .from("profiles")
                .select("telefone, nome")
                .eq("user_id", vit.created_by)
                .maybeSingle();
              if (!profile?.telefone) return;

              const eventLabels: Record<string, string> = {
                favorite: "❤️ favoritou um imóvel",
                whatsapp_click: "💬 clicou no WhatsApp",
                schedule_click: "📅 quer agendar visita",
                compare_open: "📊 está comparando imóveis",
              };
              const eventLabel = eventLabels[event_type] || event_type;
              const leadName = vit.lead_nome || "Um cliente";
              const imovelInfo = imovel_id !== "general" ? ` (imóvel #${imovel_id})` : "";

              try {
                await fetch(`${supabaseUrl}/functions/v1/whatsapp-notificacao`, {
                  method: "POST",
                  headers: { Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
                  body: JSON.stringify({
                    tipo: "vitrine_interesse",
                    telefone: profile.telefone,
                    dados: {
                      corretor_nome: profile.nome,
                      lead_nome: leadName,
                      evento: eventLabel,
                      vitrine_titulo: vit.titulo,
                      imovel_info: imovelInfo,
                    },
                  }),
                });
              } catch {}
            });
        }
      }
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ error: "Unknown action" }, 400);
  } catch (err) {
    console.error("vitrine-public error:", err);
    return jsonResponse({ error: "Internal error" }, 500);
  }
});

function jsonResponse(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
