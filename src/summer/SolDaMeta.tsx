import "./summer.css";
import { useSummer } from "./useSummer";

interface Props {
  /** 0 a 100: 0 = sol no horizonte, 100 = sol no topo. */
  pct: number;
  /** Texto dentro do sol; padrão "62%". */
  rotulo?: string;
  /** Marcas ao lado (placar da TV): ex. [0, 5, 10, 15, 20]. */
  marcas?: number[];
  /** Versão pequena (faixa da TV). */
  compacto?: boolean;
  className?: string;
}

const MAR = 20; // % da altura ocupada pelo mar
const TOPO = 84; // % da altura onde fica o centro do sol com 100%

/** O sol sobe do horizonte (0%) até o topo (100%) em 800 ms. Sem animação com "reduzir movimento" ou efeitos desligados. */
export function SolDaMeta({ pct, rotulo, marcas, compacto = false, className = "" }: Props) {
  const { movimento } = useSummer();
  const p = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
  const centro = MAR + (p / 100) * (TOPO - MAR);
  const transition = movimento ? "bottom 800ms cubic-bezier(0.22, 1, 0.36, 1)" : "none";
  return (
    <div
      role="img"
      aria-label={`Sol da meta: ${Math.floor(p)}%`}
      className={`summer-ceu-sol relative overflow-hidden rounded-2xl ${className}`}
    >
      <div
        aria-hidden
        className={`summer-sol-disco absolute left-1/2 aspect-square rounded-full ${compacto ? "w-[58%]" : "w-[34%] max-w-[120px]"}`}
        style={{ bottom: `${centro}%`, transform: "translate(-50%, 50%)", transition }}
      />
      {/* O rótulo acompanha o sol, mas nunca mergulha no mar. */}
      <span
        className={`summer-titulo absolute left-1/2 z-10 whitespace-nowrap font-extrabold ${compacto ? "text-[11px]" : "text-[clamp(13px,1.6vw,20px)]"}`}
        style={{ bottom: `${Math.max(centro, MAR + (compacto ? 14 : 9))}%`, transform: "translate(-50%, 50%)", transition, color: "var(--summer-oceano)" }}
      >
        {rotulo ?? `${Math.floor(p)}%`}
      </span>
      {marcas && (
        <div aria-hidden className="absolute inset-y-0 right-3 text-[11px] font-bold" style={{ color: "var(--summer-oceano)" }}>
          {marcas.map((m, i) => (
            <span key={m} className="absolute right-0 flex -translate-y-1/2 items-center gap-1 whitespace-nowrap"
              style={{ bottom: `calc(${MAR + (i / (marcas.length - 1)) * (TOPO - MAR)}% - 8px)` }}>
              <i className="inline-block h-px w-3 bg-current opacity-60" />{m}
            </span>
          ))}
        </div>
      )}
      <div className="summer-mar absolute inset-x-0 bottom-0 z-[5]" style={{ height: `${MAR}%` }}>
        <svg viewBox="0 0 120 10" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-1/2 w-full" aria-hidden>
          <path d="M0 4 Q10 0 20 4 T40 4 T60 4 T80 4 T100 4 T120 4 V10 H0Z" fill="#12285C" opacity="0.22" />
        </svg>
      </div>
    </div>
  );
}

/** Barra simples de progresso na cor da campanha (ou da equipe). */
export function BarraSummer({ pct, cor, fina = false }: { pct: number; cor?: string; fina?: boolean }) {
  const p = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
  return (
    <div className={`summer-barra-trilho w-full overflow-hidden rounded-full ${fina ? "h-1.5" : "h-2.5"}`}>
      <div className="summer-barra h-full rounded-full" style={{ width: `${p}%`, background: cor }} />
    </div>
  );
}
