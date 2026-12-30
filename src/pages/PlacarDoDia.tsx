// @ts-nocheck
import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { isNatal } from "@/natal/config";
import { isSummer } from "@/summer/config";
import { PlacarSummerDecor, FaixasPlacarSummer, tocarVisitaMarcadaSummer, SUMMER_FUNDO, SUMMER_CONFETE, SUMMER_TITULO_GRAD } from "@/summer/PlacarSummer";
import { PlacarNatalDecor, tocarVisitaMarcadaNatal, FaixasPlacarNatal, BarraOuroTv, NATAL_FUNDO, NATAL_CONFETE, NATAL_NOTAS_MARCADA, NATAL_NOTAS_REALIZADA, NATAL_TITULO_GRAD, NATAL_OURO } from "@/natal/PlacarNatal";

const DEFAULT_META = 20;
const META_EQUIPE = 10;

const EQUIPES = [
  { nome: "Bruno Schuler", cor: "#3350E6", corClara: "#EFF6FF", corBorda: "#1D4ED8", emoji: "💙", id: "bruno" },
  { nome: "Gabriel", cor: "#16A34A", corClara: "#F0FDF4", corBorda: "#15803D", emoji: "💚", id: "gabriel" },
  { nome: "Junior Padilha", cor: "#EA580C", corClara: "#FFF7ED", corBorda: "#C2410C", emoji: "🧡", id: "junior" },
];

const GERENTES = [
  { user_id: "fb61ecda-5c4b-49d7-bda7-ccf9b589da07", equipe: "bruno" },
  { user_id: "b3a1c3a4-f109-40ae-b5d4-15eff3a541ab", equipe: "gabriel" },
  { user_id: "7a270cc1-a457-4a02-8a62-462ba5a98937", equipe: "junior" },
];

const emptyPorEquipe = () => Object.fromEntries(EQUIPES.map(e => [e.id, []]));

function formatTime(d: Date) {
  return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "America/Sao_Paulo" });
}

function getHoje() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

function ProgressBar({ valor, meta, cor }) {
  const pct = Math.min((valor / meta) * 100, 100);
  return (
    <div style={{ background: "#1e1e2e", borderRadius: 99, height: 16, overflow: "hidden", position: "relative" }}>
      <div
        style={{
          width: `${pct}%`,
          height: "100%",
          background: cor,
          borderRadius: 99,
          transition: "width 0.8s cubic-bezier(.4,0,.2,1)",
          boxShadow: `0 0 16px ${cor}88`,
        }}
      />
      <span
        style={{
          position: "absolute",
          right: 8,
          top: "50%",
          transform: "translateY(-50%)",
          fontSize: 10,
          fontWeight: 700,
          color: "#fff",
          textShadow: "0 1px 4px #0008",
          letterSpacing: 0.5,
        }}
      >
        {Math.round(pct)}%
      </span>
    </div>
  );
}

function Confetti({ active, cores = null }) {
  const [menosMovimento, setMenosMovimento] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const atualizar = () => setMenosMovimento(media.matches);
    atualizar();
    media.addEventListener("change", atualizar);
    return () => media.removeEventListener("change", atualizar);
  }, []);
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    if (!active || menosMovimento) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * -1,
      vy: 2 + Math.random() * 3,
      vx: (Math.random() - 0.5) * 2,
      size: 6 + Math.random() * 8,
      color: (cores || ["#9333EA", "#3350E6", "#16A34A", "#F59E0B", "#EF4444"])[Math.floor(Math.random() * (cores ? cores.length : 5))],
      rot: Math.random() * 360,
      rotV: (Math.random() - 0.5) * 6,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx;
        p.rot += p.rotV;
        if (p.y > canvas.height) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [active, cores, menosMovimento]);

  if (!active || menosMovimento) return null;
  return (
    <canvas
      ref={canvasRef}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 10 }}
    />
  );
}

export default function PlacarDoDia() {
  const natal = isNatal();
  const summer = !natal && isSummer();
  const [dados, setDados] = useState(emptyPorEquipe());
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const prevTotais = useRef({});
  const prevMarcadasIds = useRef(new Set());
  const prevRealizadasIds = useRef(new Set());
  const [flashEquipe, setFlashEquipe] = useState(null);
  const [floatEquipe, setFloatEquipe] = useState(null);
  const [ranking, setRanking] = useState([]);
  const [relogio, setRelogio] = useState(new Date());
  const [ultimaVisita, setUltimaVisita] = useState({});
  const [ultimasVisitas, setUltimasVisitas] = useState([]);
  const [announcement, setAnnouncement] = useState(null);
  const announcementQueue = useRef([]);
  const announcementBusy = useRef(false);

  // Meta configurável
  const [meta, setMeta] = useState(DEFAULT_META);

  // Show admin controls if ?admin=true in URL
  const isAdminMode = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("admin") === "true";

  const handleMetaChange = (val: number) => {
    const v = Math.max(1, val || 1);
    setMeta(v);
    localStorage.setItem("placar_meta", String(v));
  };

  const audioCtxRef = useRef(null);
  const [somLiberado, setSomLiberado] = useState(true);
  useEffect(() => {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    } catch (_) { return; }
    const ctx = audioCtxRef.current;
    const checar = () => setSomLiberado(ctx.state === "running");
    const liberar = () => { void ctx.resume().then(checar).catch(() => {}); };
    ctx.addEventListener?.("statechange", checar);
    window.addEventListener("keydown", liberar);
    window.addEventListener("click", liberar);
    window.addEventListener("pointerdown", liberar);
    liberar();
    checar();
    return () => {
      ctx.removeEventListener?.("statechange", checar);
      window.removeEventListener("keydown", liberar);
      window.removeEventListener("click", liberar);
      window.removeEventListener("pointerdown", liberar);
    };
  }, []);
  function tocarSom(tipo = "marcada") {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audioCtxRef.current;
      if (natal && tipo !== "realizada") { tocarVisitaMarcadaNatal(ctx); return; }
      if (summer && tipo !== "realizada") { tocarVisitaMarcadaSummer(); return; }
      const gainNode = ctx.createGain();
      gainNode.connect(ctx.destination);
      // Realizada = conquista maior: mais alto, sequência mais longa e brilhante
      const realizada = tipo === "realizada";
      gainNode.gain.setValueAtTime(realizada ? 0.4 : 0.3, ctx.currentTime);
      const notas = natal
        ? (realizada ? NATAL_NOTAS_REALIZADA : NATAL_NOTAS_MARCADA)
        : realizada
        ? [523, 659, 784, 1047, 1319, 1568, 2093]
        : [523, 659, 784, 1047];
      const passo = natal ? (realizada ? 0.16 : 0.08) : realizada ? 0.1 : 0.12;
      const dur = realizada ? 0.18 : 0.15;
      notas.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.connect(gainNode);
        osc.frequency.value = freq;
        osc.type = realizada ? "triangle" : "sine";
        osc.start(ctx.currentTime + i * passo);
        osc.stop(ctx.currentTime + i * passo + dur);
      });
    } catch (_) {}
  }


  useEffect(() => {
    const iv = setInterval(() => setRelogio(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const atualizarTudo = useCallback(async () => {
    try {
      // RPC agregada (sem PII sensível) — funciona para anon e authenticated
      const { data: payload, error: pErr } = await supabase.rpc("rpc_placar_do_dia");
      if (pErr) throw pErr;

      const membros = (payload as any)?.membros ?? [];
      const visitasMarcadas = (payload as any)?.visitas_marcadas ?? (payload as any)?.visitas ?? [];
      const visitasRealizadas = (payload as any)?.visitas_realizadas ?? [];

      const equipeIds: Record<string, string[]> = emptyPorEquipe();
      const nomeMap: Record<string, string> = {};
      membros.forEach((m: any) => {
        const gerente = GERENTES.find(g => g.user_id === m.gerente_id);
        if (gerente && m.user_id) {
          equipeIds[gerente.equipe].push(m.user_id);
        }
        if (m.user_id) nomeMap[m.user_id] = m.nome;
      });
      // Fallback: o RPC já traz corretor_nome em cada visita
      visitasMarcadas.forEach((v: any) => {
        if (v.corretor_id && v.corretor_nome && !nomeMap[v.corretor_id]) {
          nomeMap[v.corretor_id] = v.corretor_nome;
        }
      });

      const novosDados = emptyPorEquipe();
      const ultimaPorEquipe = {};
      for (const [key, userIds] of Object.entries(equipeIds)) {
        const visitasEquipe = visitasMarcadas.filter(v => userIds.includes(v.corretor_id));
        novosDados[key] = visitasEquipe;

        if (visitasEquipe.length > 0) {
          const maisRecente = visitasEquipe.reduce((a, b) =>
            new Date(a.created_at) > new Date(b.created_at) ? a : b
          );
          const hora = new Date(maisRecente.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
          ultimaPorEquipe[key] = {
            nome: nomeMap[maisRecente.corretor_id] || "—",
            hora,
          };
        }
      }

      for (const key of Object.keys(novosDados)) {
        const novoTotal = novosDados[key].length;
        if (prevTotais.current[key] !== undefined && novoTotal > prevTotais.current[key]) {
          setFlashEquipe(key);
          setFloatEquipe(key);
          setTimeout(() => setFlashEquipe(null), 2000);
          setTimeout(() => setFloatEquipe(null), 1500);
        }
        prevTotais.current[key] = novoTotal;
      }

      // A RPC entrega eventos canônicos separados; não inferimos realização pelo status atual.
      const isFirstEventLoad = prevMarcadasIds.current.size === 0 && prevRealizadasIds.current.size === 0;
      const equipeDeUser = (uid) =>
        Object.entries(equipeIds).find(([, ids]) => ids.includes(uid))?.[0];
      const eventos = [];
      visitasMarcadas.forEach((v) => {
        if (!isFirstEventLoad && !prevMarcadasIds.current.has(v.id)) {
          const nomeCompleto = nomeMap[v.corretor_id] || v.corretor_nome || "—";
          const primeiroNome = nomeCompleto.split(" ")[0];
          const corEquipe = EQUIPES.find(e => e.id === equipeDeUser(v.corretor_id))?.cor || "#F59E0B";
          eventos.push({ tipo: "marcada", nome: primeiroNome, cliente: v.nome_cliente || null, empreendimento: v.empreendimento || null, cor: corEquipe });
        }
      });
      visitasRealizadas.forEach((v) => {
        if (!isFirstEventLoad && !prevRealizadasIds.current.has(v.id)) {
          const nomeCompleto = nomeMap[v.corretor_id] || v.corretor_nome || "—";
          const primeiroNome = nomeCompleto.split(" ")[0];
          const corEquipe = EQUIPES.find(e => e.id === equipeDeUser(v.corretor_id))?.cor || "#F59E0B";
          eventos.push({ tipo: "realizada", nome: primeiroNome, cliente: v.nome_cliente || null, empreendimento: v.empreendimento || null, cor: corEquipe });
        }
      });
      prevMarcadasIds.current = new Set(visitasMarcadas.map(v => v.id));
      prevRealizadasIds.current = new Set(visitasRealizadas.map(v => v.id));
      if (eventos.length > 0) {
        announcementQueue.current.push(...eventos);
      }

      const contagemPorUser = {};
      visitasMarcadas.forEach((v) => {
        contagemPorUser[v.corretor_id] = (contagemPorUser[v.corretor_id] || 0) + 1;
      });
      const equipeDoUser = (uid) =>
        Object.entries(equipeIds).find(([, ids]) => ids.includes(uid))?.[0];
      const sorted = Object.entries(contagemPorUser)
        .map(([uid, count]) => ({
          nome: nomeMap[uid] || uid.slice(0, 8),
          count,
          cor: EQUIPES.find(e => e.id === equipeDoUser(uid))?.cor || "#F59E0B",
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map((item, i) => ({ ...item, pos: i + 1 }));


      // Feed últimas visitas with client name
      const feedVisitas = [...visitasMarcadas]
        .sort((a, b) => new Date(b.evento_em ?? b.created_at).getTime() - new Date(a.evento_em ?? a.created_at).getTime())
        .slice(0, 10)
        .map(v => {
          const equipe = Object.entries(equipeIds).find(([, ids]) => ids.includes(v.corretor_id))?.[0];
          const primeiroNome = (nomeMap[v.corretor_id] || "—").split(" ")[0];
          return {
            corretor: primeiroNome,
            cliente: v.nome_cliente || "—",
            empreendimento: v.empreendimento || null,
            dataVisita: v.data_visita || null,
            hora: new Date(v.evento_em ?? v.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }),
            equipe,
          };
        });
      setUltimasVisitas(feedVisitas);

      setRanking(sorted);
      setDados(novosDados);
      setUltimaVisita(ultimaPorEquipe);
      setUltimaAtualizacao(new Date());
      setLoading(false);
      setErro(null);
    } catch (e) {
      setErro(e.message);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    atualizarTudo();
    // Poll a cada 15s (substitui o realtime, que exigia SELECT anon nas tabelas)
    const interval = setInterval(atualizarTudo, 15000);
    return () => {
      clearInterval(interval);
    };
  }, [atualizarTudo]);

  // Consumidor da fila de anúncios: mostra um por vez (~4s) e toca o som do tipo
  useEffect(() => {
    const iv = setInterval(() => {
      if (announcementBusy.current) return;
      const proximo = announcementQueue.current.shift();
      if (!proximo) return;
      announcementBusy.current = true;
      setAnnouncement({ ...proximo, key: Date.now() });
      tocarSom(proximo.tipo);
      setTimeout(() => setAnnouncement(null), 4000);
      setTimeout(() => { announcementBusy.current = false; }, 4400);
    }, 400);
    return () => clearInterval(iv);
  }, []);



  const totais = Object.fromEntries(EQUIPES.map(e => [e.id, (dados[e.id] || []).length]));

  const totalGeral = EQUIPES.reduce((sum, e) => sum + (totais[e.id] || 0), 0);
  const metaGeralAtingida = totalGeral >= meta;

  const [escalaTv, setEscalaTv] = useState<number | null>(null);
  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth, h = window.innerHeight;
      setEscalaTv(w >= 700 ? Math.min(w / 1280, h / 720) : null);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  const palco = escalaTv !== null;

  const medalhas = ["🥇", "🥈", "🥉", "4º", "5º"];
  const ordemEquipes = [...EQUIPES].sort((a, b) => totais[b.id] - totais[a.id]);
  const liderEquipe = ordemEquipes[0]?.id;

  if (loading) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #0a0a1a 0%, #0f0f2e 50%, #0a0a1a 100%)", fontFamily: "'Bebas Neue', 'Impact', sans-serif", color: "#fff" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏆</div>
          <div style={{ fontSize: 24, letterSpacing: 4, color: "#ffffff88" }}>CARREGANDO PLACAR...</div>
        </div>
      </div>
    );
  }

  if (erro) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #0a0a1a 0%, #0f0f2e 50%, #0a0a1a 100%)", fontFamily: "'Bebas Neue', 'Impact', sans-serif", color: "#EF4444" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>Erro ao carregar dados</div>
          <div style={{ fontSize: 14, fontFamily: "monospace", opacity: 0.7 }}>{erro}</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap');
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(0.8)} }
        @keyframes cardPulse { 0%{transform:scale(1)} 25%{transform:scale(1.03)} 50%{transform:scale(1)} 75%{transform:scale(1.02)} 100%{transform:scale(1)} }
        @keyframes floatUp { 0%{opacity:1;transform:translateY(0) scale(1)} 100%{opacity:0;transform:translateY(-60px) scale(1.3)} }
        @keyframes metaPulse { 0%,100%{opacity:1;text-shadow:0 0 10px currentColor} 50%{opacity:.7;text-shadow:0 0 30px currentColor} }
        @keyframes slideDown { 0%{opacity:0;transform:translateY(-20px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes flash { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes glowPulse {
          0%,100% { box-shadow: 0 0 20px var(--glow-color, #9333EA66); }
          50% { box-shadow: 0 0 50px var(--glow-color-strong, #9333EAcc); }
        }
        @keyframes festaBg {
          0%,100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        * { box-sizing: border-box; }
        body { margin: 0; }
        .card-pulse { animation: cardPulse 0.6s ease-out; }
        .float-up { animation: floatUp 1.5s ease-out forwards; pointer-events: none; }
        .glow-leader { animation: glowPulse 2s ease-in-out infinite; }
        .festa-card { background-size: 200% 200% !important; animation: festaBg 3s ease infinite !important; }
        @keyframes announceIn {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.6); }
          15% { opacity: 1; transform: translate(-50%, -50%) scale(1.08); }
          25% { transform: translate(-50%, -50%) scale(1); }
          85% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
        }
        @keyframes announceBackdrop { 0%{opacity:0} 12%{opacity:1} 88%{opacity:1} 100%{opacity:0} }
      `}</style>
      <div style={palco ? { position: "fixed", inset: 0, overflow: "hidden", background: "#05060f" } : undefined}>
      <div style={{
        ...(palco ? { position: "absolute", left: "50%", top: "50%", width: 1280, height: 720, transform: `translate(-50%, -50%) scale(${escalaTv})`, transformOrigin: "center center" } : { height: "100vh" }),
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        background: natal ? NATAL_FUNDO : summer ? SUMMER_FUNDO : "linear-gradient(135deg, #0a0a1a 0%, #0f0f2e 50%, #0a0a1a 100%)",
        fontFamily: "'Bebas Neue', 'Impact', sans-serif",
        color: "#fff",
        padding: 0,
        margin: 0,
        position: "relative",
      }}>
        {natal && <PlacarNatalDecor />}
        {summer && <PlacarSummerDecor />}
        {!somLiberado && (
          <div role="status" style={{ position: "absolute", bottom: 16, right: 16, zIndex: 50, background: "rgba(0,0,0,0.7)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 12, padding: "8px 14px", fontSize: 16 }}>
            🔔 Toque OK no controle para ativar o som
          </div>
        )}
        <Confetti active={metaGeralAtingida} cores={natal ? NATAL_CONFETE : summer ? SUMMER_CONFETE : null} />

        {/* Anúncio no meio da tela */}
        {announcement && (() => {
          const realizada = announcement.tipo === "realizada";
          const cor = natal ? NATAL_OURO : (announcement.cor || "#F59E0B");
          const detalhe = [announcement.cliente, announcement.empreendimento].filter(Boolean).join(" · ");
          return (
            <div key={announcement.key} style={{
              position: "fixed", inset: 0, zIndex: 9999,
              display: "flex", alignItems: "center", justifyContent: "center",
              pointerEvents: "none",
            }}>
              <div style={{
                position: "absolute", inset: 0,
                background: "radial-gradient(ellipse at center, #000000cc 0%, #000000e6 100%)",
                animation: "announceBackdrop 4s ease forwards",
              }} />
              <div style={{
                position: "absolute", top: "50%", left: "50%",
                animation: "announceIn 4s ease forwards",
                textAlign: "center",
                padding: "40px 64px",
                borderRadius: 28,
                background: `linear-gradient(135deg, ${cor}22, #0d0d20, ${cor}11)`,
                border: `3px solid ${cor}`,
                boxShadow: `0 0 ${realizada ? 120 : 80}px ${cor}${realizada ? "cc" : "88"}, inset 0 0 60px ${cor}22`,
                maxWidth: "90vw",
              }}>
                <div style={{
                  fontSize: "clamp(28px, 4vw, 52px)",
                  letterSpacing: 6,
                  color: cor,
                  textTransform: "uppercase",
                  fontWeight: 900,
                  textShadow: `0 0 30px ${cor}`,
                  marginBottom: 8,
                }}>
                    {natal ? (realizada ? "🔔 Visita Realizada" : "🎁 Visita Marcada") : realizada ? "✅ Visita Realizada" : "🎯 Visita Marcada"}
                </div>
                <div style={{
                  fontSize: "clamp(56px, 10vw, 140px)",
                  lineHeight: 1,
                  letterSpacing: 2,
                  color: "#fff",
                  textTransform: "uppercase",
                  fontWeight: 900,
                  textShadow: `0 0 50px ${cor}aa`,
                }}>
                  {announcement.nome}
                </div>
                {detalhe && (
                  <div style={{
                    fontSize: "clamp(14px, 2vw, 24px)",
                    letterSpacing: 3,
                    color: "#ffffffbb",
                    marginTop: 14,
                    fontFamily: "monospace",
                    textTransform: "uppercase",
                  }}>{detalhe}</div>
                )}
                {natal && realizada && (
                  <div style={{ fontSize: "clamp(16px, 2.4vw, 30px)", letterSpacing: 3, color: NATAL_OURO, marginTop: 12 }}>+1 CHAVE PARA A MISSÃO 🔑</div>
                )}
                {natal && <img src="/natal/gorro_3d.png" alt="" aria-hidden style={{ position: "absolute", top: -34, right: -26, height: 70, transform: "rotate(18deg)" }} />}
              </div>
            </div>
          );
        })()}



        {/* Header */}
        <div style={{ textAlign: "center", padding: natal || summer ? "28px 24px 4px" : "6px 24px 4px", minHeight: natal || summer ? 96 : undefined, borderBottom: "1px solid #ffffff14", flexShrink: 0, position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: 9, letterSpacing: 4, color: "#ffffff44", fontFamily: "monospace", marginBottom: 1 }}>
            UHOME NEGÓCIOS IMOBILIÁRIOS
          </div>
          <h1 style={{
            fontSize: "clamp(20px, 3.5vw, 40px)",
            letterSpacing: 4,
            margin: 0,
            lineHeight: 1.1,
            background: natal ? NATAL_TITULO_GRAD : summer ? SUMMER_TITULO_GRAD : "linear-gradient(90deg, #F59E0B, #EF4444, #9333EA)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textTransform: "uppercase",
          }}>{natal ? "🎄 Placar de Natal 🎄" : summer ? "☀️ Placar Summer ☀️" : "⚡ Placar do Dia ⚡"}</h1>
          <p style={{
            fontSize: "clamp(8px, 1vw, 11px)",
            letterSpacing: 6,
            color: "#ffffff55",
            margin: "1px 0 0",
            textTransform: "uppercase",
            fontFamily: "monospace",
            fontWeight: 400,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
          }}>
            <span>{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" })}</span>
            <span style={{ color: "#F59E0B", fontSize: "clamp(10px, 1.3vw, 16px)", fontWeight: 700, letterSpacing: 2 }}>
              {formatTime(relogio)}
            </span>
          </p>
        </div>

        {/* Meta geral da empresa */}
        <div style={{ padding: "4px 32px 6px", background: "#ffffff06", borderBottom: "1px solid #ffffff14", flexShrink: 0 }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 3,
            fontSize: 10,
            letterSpacing: 2,
            color: "#ffffff77",
            textTransform: "uppercase",
            fontFamily: "monospace",
          }}>
            <span>🎯 META DA EMPRESA — VISITAS MARCADAS HOJE</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{
                fontSize: "clamp(20px, 3vw, 36px)",
                fontWeight: 900,
                color: metaGeralAtingida ? "#22c55e" : "#F59E0B",
                lineHeight: 1,
                letterSpacing: 2,
                fontFamily: "'Bebas Neue', 'Impact', sans-serif",
              }}>{totalGeral}</span>
              <span style={{ fontSize: "clamp(14px, 2vw, 24px)", color: "#ffffff55", fontWeight: 400 }}>/</span>
              {isAdminMode ? (
                <input
                  type="number"
                  value={meta}
                  onChange={e => handleMetaChange(Number(e.target.value))}
                  style={{ width: 60, background: "transparent", border: "1px solid #ffffff33", borderRadius: 6, color: "#fff", padding: "2px 8px", fontSize: 14, fontFamily: "'Bebas Neue', 'Impact', sans-serif" }}
                />
              ) : (
                <span style={{
                  fontSize: "clamp(20px, 3vw, 36px)",
                  fontWeight: 900,
                  color: metaGeralAtingida ? "#22c55e" : "#F59E0B",
                  lineHeight: 1,
                  letterSpacing: 2,
                  fontFamily: "'Bebas Neue', 'Impact', sans-serif",
                }}>{meta}</span>
              )}
            </div>
          </div>
          {natal ? <BarraOuroTv valor={totalGeral} meta={meta} /> : <ProgressBar valor={totalGeral} meta={meta} cor={metaGeralAtingida ? "#22c55e" : "#F59E0B"} />}
          {metaGeralAtingida && (
            <div style={{ textAlign: "center", marginTop: 4, fontSize: "clamp(14px, 2vw, 20px)", letterSpacing: 4, color: "#22c55e", animation: "metaPulse 1.5s infinite", fontWeight: 900 }}>
              {natal ? "🔔 META BATIDA! 🔔" : "🎉 META BATIDA! 🎉"}
            </div>
          )}
        </div>

        {/* Main content: Cards + Feed lateral */}
        <div style={{ display: "flex", gap: 10, padding: "8px 20px", flex: 1, minHeight: 0, overflow: "hidden" }}>

          {/* Left: Cards + Ranking */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, minHeight: 0 }}>
            {/* Cards das equipes */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 10,
              flex: 1,
              minHeight: 0,
            }}>
              {ordemEquipes.map((equipe, posGlobal) => {
                const total = totais[equipe.id];
                const metaBatida = total >= META_EQUIPE;
                const isFlash = flashEquipe === equipe.id;
                const isFloat = floatEquipe === equipe.id;
                const isLider = equipe.id === liderEquipe && total > 0;
                const ultima = ultimaVisita[equipe.id];

                return (
                  <div
                    key={equipe.id}
                    className={[
                      isFlash ? "card-pulse" : "",
                      isLider ? "glow-leader" : "",
                      metaBatida ? "festa-card" : "",
                    ].filter(Boolean).join(" ")}
                    style={{
                      "--glow-color": `${equipe.cor}66`,
                      "--glow-color-strong": `${equipe.cor}cc`,
                      background: metaBatida
                        ? `linear-gradient(135deg, ${equipe.cor}33, #0d0d20, ${equipe.cor}22)`
                        : isFlash
                        ? `${equipe.cor}22`
                        : "#0d0d20",
                      border: `2px solid ${isFlash ? equipe.cor : metaBatida ? equipe.cor + "88" : equipe.corBorda + "44"}`,
                      borderRadius: 16,
                      padding: natal ? "22px 14px 10px" : "10px 14px",
                      transition: "all 0.3s",
                      position: "relative",
                      overflow: "hidden",
                      boxShadow: isFlash
                        ? `0 0 50px ${equipe.cor}88, inset 0 0 30px ${equipe.cor}22`
                        : metaBatida
                        ? `0 0 30px ${equipe.cor}44`
                        : "none",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <div style={{ position: "absolute", top: 8, right: 10, fontSize: 22, opacity: posGlobal === 0 ? 1 : 0.5 }}>
                      {posGlobal === 0 ? "🥇" : posGlobal === 1 ? "🥈" : "🥉"}
                    </div>
                    {natal && <div aria-hidden style={{ position: "absolute", top: 0, left: 0, right: 0, height: 12, backgroundImage: "url(/natal/luzes_varal_1600.svg)", backgroundSize: "auto 12px", backgroundRepeat: "repeat-x", opacity: 0.8 }} />}
                    {natal && posGlobal === 0 && <img src="/natal/gorro_3d.png" alt="" aria-hidden style={{ position: "absolute", top: -2, right: 2, height: 26, transform: "rotate(18deg)" }} />}
                    {isFloat && (
                      <div className="float-up" style={{
                        position: "absolute", top: "30%", left: "50%", transform: "translateX(-50%)",
                        fontSize: 32, fontWeight: 900, color: equipe.cor, zIndex: 5,
                        textShadow: `0 0 20px ${equipe.cor}`,
                      }}>+1 🎯</div>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative", zIndex: 2 }}>
                      <span style={{ fontSize: 24 }}>{equipe.emoji}</span>
                      <h2 style={{ fontSize: "clamp(16px, 2.5vw, 24px)", letterSpacing: 2, textTransform: "uppercase", margin: "0 0 2px", color: equipe.cor }}>{equipe.nome}</h2>
                    </div>
                    <div style={{ fontSize: "clamp(40px, 7vw, 72px)", fontWeight: 900, color: equipe.cor, lineHeight: 1, letterSpacing: -2, textShadow: `0 0 40px ${equipe.cor}66`, margin: "2px 0" }}>{total}</div>
                    <div style={{ fontSize: 10, letterSpacing: 2, color: "#ffffff55", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 6, minHeight: 14 }}>
                      {ultima ? `Última: ${ultima.nome} às ${ultima.hora}` : "visitas marcadas hoje"}
                    </div>
                    <ProgressBar valor={total} meta={META_EQUIPE} cor={equipe.cor} />
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 10, color: "#ffffff44", fontFamily: "monospace", letterSpacing: 1 }}>
                      <span>META: {META_EQUIPE}</span>
                      <span>{metaBatida ? (natal ? "✅ CONCLUÍDA 🎁" : "✅ CONCLUÍDA") : `FALTAM: ${META_EQUIPE - total}`}</span>

                    </div>
                    {metaBatida && (
                      <div style={{ textAlign: "center", marginTop: 8, fontSize: "clamp(14px, 2vw, 20px)", letterSpacing: 3, color: equipe.cor, animation: "metaPulse 1.5s infinite", fontWeight: 900 }}>
                        🏆 META BATIDA!
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Ranking individual */}
            {ranking.length > 0 && (
              <div style={{ flexShrink: 0 }}>
                <div style={{ fontSize: "clamp(12px, 1.8vw, 16px)", letterSpacing: 4, textTransform: "uppercase", color: "#ffffff77", marginBottom: 6, textAlign: "center" }}>🏅 Top 5 — Quem mais marcou hoje</div>
                <div style={{ display: "grid", gridTemplateColumns: `repeat(${ranking.length}, minmax(0, 260px))`, justifyContent: "center", gap: 12 }}>
                  {ranking.map((c, i) => (
                    <div key={c.nome} style={{
                      background: i === 0 ? "#1a1400" : "#0d0d14",
                      border: `1px solid ${i === 0 ? "#F59E0B66" : c.cor + "44"}`,
                      borderRadius: 10, padding: "6px 6px", textAlign: "center",
                    }}>
                      <div style={{ fontSize: 18 }}>{medalhas[i]}</div>
                      <div style={{ fontSize: "clamp(18px, 2.5vw, 28px)", fontWeight: 900, color: i === 0 ? "#F59E0B" : c.cor, lineHeight: 1 }}>{c.count}</div>
                      <div style={{ fontSize: "clamp(9px, 1.1vw, 12px)", color: "#ffffffcc", marginTop: 2, fontFamily: "monospace", letterSpacing: 1, wordBreak: "break-word" }}>{c.nome}</div>
                    </div>
                  ))}

                </div>
              </div>
            )}
          </div>

          {/* Right: Feed lateral (260px fixo, esconde < 1024px) */}
          <div className="placar-feed-lateral" style={{
            width: 260,
            flexShrink: 0,
            background: "#0a0a18",
            border: "1px solid #ffffff14",
            borderRadius: 12,
            padding: 16,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            minHeight: 0,
          }}>
            {!palco && <style>{`@media (max-width: 1024px) { .placar-feed-lateral { display: none !important; } }`}</style>}
            <div style={{
              fontSize: "clamp(12px, 1.5vw, 16px)",
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#F59E0B",
              marginBottom: 12,
              textAlign: "center",
              fontWeight: 900,
              flexShrink: 0,
            }}>{natal ? "🎁 ÚLTIMAS VISITAS" : "⚡ ÚLTIMAS VISITAS"}</div>

            <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", gap: 6 }}>
              {ultimasVisitas.length === 0 ? (
                <div style={{ color: "#ffffff33", fontSize: 11, fontFamily: "monospace", textAlign: "center", marginTop: 20 }}>
                  Nenhuma visita hoje ainda
                </div>
              ) : (
                ultimasVisitas.map((v, i) => {
                  const corBolinha = EQUIPES.find(e => e.id === v.equipe)?.cor || "#666";
                  return (
                    <div
                      key={`${v.corretor}-${v.hora}-${i}`}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 8,
                        padding: "6px 8px",
                        background: i === 0 ? "#ffffff08" : "transparent",
                        borderRadius: 8,
                        border: i === 0 ? "1px solid #ffffff14" : "1px solid transparent",
                        animation: i === 0 ? "slideDown 0.4s ease-out" : "none",
                        transition: "all 0.3s",
                      }}
                    >
                      <div style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: corBolinha,
                        boxShadow: `0 0 6px ${corBolinha}88`,
                        flexShrink: 0,
                        marginTop: 3,
                      }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: 11,
                          color: "#ffffffcc",
                          fontFamily: "monospace",
                          letterSpacing: 0.5,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          fontWeight: 700,
                        }}>{v.corretor} → {v.cliente}</div>
                        <div style={{
                          fontSize: 10,
                          color: "#ffffff55",
                          fontFamily: "monospace",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}>
                          {v.empreendimento && <span>{v.empreendimento}</span>}
                          {v.empreendimento && v.dataVisita && <span> · </span>}
                          {v.dataVisita && <span>📅 {v.dataVisita.split("-").reverse().join("/")}</span>}
                        </div>
                      </div>
                      <div style={{
                        fontSize: 10,
                        color: "#ffffff55",
                        fontFamily: "monospace",
                        fontWeight: 700,
                        letterSpacing: 1,
                        flexShrink: 0,
                      }}>{v.hora}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {natal && <FaixasPlacarNatal />}
        {summer && <FaixasPlacarSummer somLigado={somLiberado} />}

        {/* Footer */}
        <div style={{
          textAlign: "center",
          padding: "4px 24px 8px",
          color: "#ffffff33",
          fontSize: 9,
          fontFamily: "monospace",
          letterSpacing: 2,
          flexShrink: 0,
        }}>
          <span style={{
            display: "inline-block",
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#22c55e",
            marginRight: 6,
            animation: "pulse 1.5s infinite",
          }} />
          AO VIVO · REALTIME + POLLING 30S
          {ultimaAtualizacao && ` · ${formatTime(ultimaAtualizacao)}`}
        </div>
      </div>
      </div>
    </>
  );
}
