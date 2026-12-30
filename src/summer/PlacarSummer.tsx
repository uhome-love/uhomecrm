// Placar Summer (TV): peças visuais, faixa da campanha e sons. Removível apagando src/summer/.
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import ondaVenda from "./onda_venda.mp3.asset.json";
import sinoVisita from "./sino_visita.mp3.asset.json";
import { COR_HEX, META_EQUIPE, META_UHOME, diasAteFim, guardaSol } from "./config";
import { brlCurto, miCurto, pctDe } from "./missao";
import { SolDaMeta } from "./SolDaMeta";
import "./summer.css";

export const SUMMER_FUNDO = "linear-gradient(180deg, #2E49D6 0%, #4969FF 55%, #6E88FF 100%)";
export const SUMMER_CONFETE = ["#FFC23D", "#12B5A6", "#FFFFFF", "#DCE6FF"];
export const SUMMER_TITULO_GRAD = "linear-gradient(90deg, #FFFFFF, #FFE6A8, #FFC23D, #FFE6A8, #FFFFFF)";

function tocar(url: string, volume = 0.9) {
  try {
    const a = new Audio(url);
    a.volume = volume;
    void a.play().catch(() => {});
  } catch (_) { /* sem som: segue em silêncio */ }
}
/** Som de onda quando entra uma venda. */
export const tocarVendaSummer = () => tocar(ondaVenda.url);
/** Sino quando uma visita é marcada. */
export const tocarVisitaMarcadaSummer = () => tocar(sinoVisita.url);

/** Faixa listrada no topo, símbolo à esquerda e contagem à direita. */
export function PlacarSummerDecor() {
  return (
    <>
      <div aria-hidden className="summer-faixa" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14, zIndex: 2 }} />
      <div style={{ position: "absolute", top: 24, left: 20, zIndex: 3, display: "flex", alignItems: "center", gap: 8, pointerEvents: "none" }}>
        <img src="/summer/simbolo_fundo_escuro.svg" alt="" aria-hidden style={{ height: 58 }} />
        <div style={{ fontSize: 15, letterSpacing: 4, lineHeight: 1.05 }}>SUMMER<br />2027</div>
      </div>
      <div style={{ position: "absolute", top: 30, right: 24, zIndex: 3, background: "#FFE6A8", color: "#5C3D00", borderRadius: 99, padding: "6px 16px", fontSize: "clamp(16px, 1.8vw, 24px)", letterSpacing: 2 }}>
        ☀️ FALTAM {diasAteFim()} DIAS
      </div>
    </>
  );
}

type DadosSummer = {
  vgv_campanha: number;
  vendas: number;
  equipes: { gerente_id: string | null; equipe: string | null; vgv: number; vendas: number }[];
  top_semana: { nome: string; equipe: string; n: number }[];
};

/**
 * Faixa do Placar Summer: sol de 0 a 20 mi, um guarda-sol por venda na cor da equipe e mais visitas na semana.
 * Toca a onda quando o total de vendas sobe (nunca na primeira carga) e só com o som ligado.
 */
export function FaixasPlacarSummer({ somLigado = true }: { somLigado?: boolean }) {
  const [d, setD] = useState<DadosSummer | null>(null);
  const anterior = useRef<number | null>(null);
  const som = useRef(somLigado);
  som.current = somLigado;
  useEffect(() => {
    let vivo = true;
    const carregar = async () => {
      const { data } = await supabase.rpc("rpc_placar_summer");
      if (!vivo || !data) return;
      const novo = data as unknown as DadosSummer;
      const total = Number(novo.vendas) || 0;
      if (anterior.current !== null && total > anterior.current && som.current) tocarVendaSummer();
      anterior.current = total;
      setD(novo);
    };
    carregar();
    const iv = setInterval(carregar, 60_000);
    return () => { vivo = false; clearInterval(iv); };
  }, []);
  if (!d) return null;
  const medalha = ["🥇", "🥈", "🥉"];
  const vgv = Number(d.vgv_campanha) || 0;
  const porGerente = new Map(d.equipes.filter((e) => e.gerente_id).map((e) => [e.gerente_id as string, e]));
  const equipes = Object.entries(META_EQUIPE).map(([id, m]) => ({ id, ...m, vgv: Number(porGerente.get(id)?.vgv) || 0, vendas: Number(porGerente.get(id)?.vendas) || 0 }));
  const outras = d.equipes.filter((e) => !e.gerente_id || !META_EQUIPE[e.gerente_id]).reduce((s, e) => s + (Number(e.vgv) || 0), 0);
  const caixa: React.CSSProperties = { background: "#F5F7FF", color: "#12285C", borderRadius: 14, padding: "8px 12px", fontFamily: "Montserrat, system-ui, sans-serif" };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "0.9fr 2.4fr 1fr", gap: 10, padding: "0 20px 4px", flexShrink: 0, position: "relative", zIndex: 1 }}>
      <div style={{ ...caixa, display: "grid", gridTemplateColumns: "92px 1fr", gap: 10, alignItems: "center" }}>
        <SolDaMeta pct={pctDe(vgv, META_UHOME)} rotulo={miCurto(vgv)} compacto className="h-[96px]" />
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.7 }}>SOL DA META · 0 A 20 MI</div>
          <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.1 }}>{brlCurto(vgv)}</div>
          <div style={{ fontSize: 11 }}>de {brlCurto(META_UHOME)}{outras > 0 ? ` · outras vendas ${brlCurto(outras)}` : ""}</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        {equipes.map((e) => (
          <div key={e.id} style={caixa}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", columnGap: 6 }}>
              <b style={{ fontSize: 15, whiteSpace: "nowrap" }}>Equipe {e.nome}</b>
              <span style={{ fontSize: 14, fontWeight: 800, whiteSpace: "nowrap" }}>{brlCurto(e.vgv)} <small style={{ fontWeight: 500, opacity: 0.7 }}>de {miCurto(e.meta)} mi</small></span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 3, minHeight: 24, margin: "5px 0" }}>
              {Array.from({ length: Math.min(e.vendas, 14) }).map((_, i) => <img key={i} src={guardaSol(e.cor)} alt="" aria-hidden style={{ height: 22, width: 22 }} />)}
              {e.vendas > 14 && <span style={{ fontSize: 12, fontWeight: 800, alignSelf: "center" }}>+{e.vendas - 14}</span>}
              {e.vendas === 0 && <span style={{ fontSize: 11, opacity: 0.6, alignSelf: "center" }}>Primeiro guarda-sol a caminho</span>}
            </div>
            <div style={{ height: 7, borderRadius: 99, background: "#DCE6FF", overflow: "hidden" }}>
              <div style={{ width: `${pctDe(e.vgv, e.meta)}%`, height: "100%", borderRadius: 99, background: COR_HEX[e.cor], transition: "width .8s" }} />
            </div>
          </div>
        ))}
      </div>
      <div style={caixa}>
        <b style={{ fontSize: 14 }}>Mais visitas na semana</b>
        <div style={{ marginTop: 4, display: "grid", gap: 2, fontSize: 14, fontWeight: 600 }}>
          {d.top_semana.length
            ? d.top_semana.map((t, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between" }}><span>{medalha[i]} {t.nome}</span><b>{t.n}</b></div>)
            : <span style={{ opacity: 0.6, fontWeight: 500 }}>Ninguém realizou visita ainda</span>}
        </div>
        <div style={{ marginTop: 4, fontSize: 10.5, opacity: 0.7 }}>Vendeu? Abre mais um guarda-sol e toca o som da onda.</div>
      </div>
    </div>
  );
}
