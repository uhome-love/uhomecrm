import { isSummer } from "./config";
import "./summer.css";

/** Textos/imagens do login no Summer. Remover junto com a pasta src/summer. */
export function loginSummer() {
  if (!isSummer()) return null;
  return { homi: "/summer/homi_verao.webp", homiAlt: "Homi de verão, com óculos e colar havaiano" };
}

/** Símbolo ao lado do logo, na tela de login. */
export function SeloLoginSummer() {
  if (!isSummer()) return null;
  return (
    <span className="ml-3 hidden items-center gap-2 border-l border-border pl-3 align-middle sm:inline-flex">
      <img src="/summer/simbolo_cor.svg" alt="" aria-hidden className="h-9 w-auto" />
      <span className="summer-titulo text-[13px] font-extrabold uppercase leading-[1.05] tracking-[0.16em] text-primary">Summer<br />2027</span>
    </span>
  );
}

/** Painel do login no Summer (só decoração): céu, sol atrás do Homi e mar. */
export function PainelLoginSummer() {
  return (
    <aside className="summer-ceu-sol relative m-4 hidden flex-[1.15] flex-col justify-between overflow-hidden rounded-3xl p-14 lg:flex" style={{ color: "var(--summer-oceano)" }}>
      <article className="relative z-10 max-w-[340px] rounded-2xl bg-white p-6 shadow-xl">
        <p className="text-xs font-bold" style={{ color: "var(--summer-azul)" }}>Summer Uhome · até 28/02</p>
        <h2 className="summer-titulo mt-1.5 text-[22px] font-extrabold leading-tight">Quanto mais visitas, mais vendas.</h2>
      </article>

      <div aria-hidden className="absolute bottom-[16%] right-[2%] aspect-square w-[48%] rounded-full" style={{ background: "var(--summer-sol)" }} />
      <div aria-hidden className="summer-mar absolute inset-x-0 bottom-0 h-[20%]">
        <svg viewBox="0 0 240 10" preserveAspectRatio="none" className="absolute inset-x-0 -top-[9px] h-[10px] w-full">
          <path d="M0 10 Q5 0 10 10 T20 10 T30 10 T40 10 T50 10 T60 10 T70 10 T80 10 T90 10 T100 10 T110 10 T120 10 T130 10 T140 10 T150 10 T160 10 T170 10 T180 10 T190 10 T200 10 T210 10 T220 10 T230 10 T240 10Z" fill="#4969FF" />
        </svg>
      </div>
      <img src="/summer/homi_verao.webp" alt="Homi de verão, com óculos e colar havaiano" className="absolute bottom-[3%] right-[3%] z-10 w-[46%] max-w-[460px] drop-shadow-2xl" />

      <h1 className="summer-titulo relative z-10 mb-[max(22%,calc(20vh-30px))] max-w-[44%] text-[clamp(30px,3.3vw,52px)] font-extrabold leading-[1.04] tracking-tight">
        O sol sobe quando a gente vende.
      </h1>
    </aside>
  );
}
