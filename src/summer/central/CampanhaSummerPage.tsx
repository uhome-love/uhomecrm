import { useSearchParams } from "react-router-dom";
import { todayBRT } from "@/lib/brtTime";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useSummer } from "../useSummer";
import { diasAteFim, ehSexta, SUMMER_FIM, SUMMER_INICIO } from "../config";
import { semanaDaCampanha } from "../mural";
import { MissaoSummerCard } from "../MissaoSummerCard";
import { CorridaSummerEquipe } from "../CorridaSummerEquipe";
import { MissaoSummerEmpresa } from "../MissaoSummerEmpresa";
import { useMissaoSummer } from "../useMissaoSummer";
import { conteudo } from "./conteudo";
import { AbaMural } from "./AbaMural";
import { AbaQuiz } from "./AbaQuiz";
import { AbaCards, AbaMensagens, AbaProdutos } from "./AbasConteudo";
import { AbaPremios } from "./AbaPremios";
import { AbaPremiosEquipe } from "./AbaPremiosEquipe";
import "../summer.css";

const ABAS = [
  ["visao", "Visão geral"], ["mural", "Mural das vendas"], ["quiz", "Treino e quiz"], ["produtos", "Produtos"],
  ["cards", "Cards"], ["mensagens", "Mensagens"], ["premios", "Prêmios e regras"], ["equipe", "Prêmios da equipe"],
] as const;
type Aba = (typeof ABAS)[number][0];

function VisaoGeral({ userId, perfil }: { userId?: string; perfil: "direcao" | "gerente" | "corretor" | "outro" }) {
  const hoje = todayBRT();
  const n = semanaDaCampanha(hoje);
  const foco = conteudo.semanas[n - 1];
  return (
    <div className="space-y-4">
      {ehSexta(hoje) && hoje >= SUMMER_INICIO && hoje <= SUMMER_FIM && (
        <p className="summer-areia rounded-2xl px-4 py-3 text-sm font-bold">🍦⚡ Sexta do picolé e energético: hoje tem para o time todo.</p>
      )}
      {perfil === "direcao" && <MissaoSummerEmpresa />}
      {perfil === "gerente" && <CorridaSummerEquipe gerenteId={userId} />}
      {perfil === "corretor" && <MissaoSummerCard userId={userId} />}
      <div className="grid gap-3 md:grid-cols-2">
        <article className="summer-ceu rounded-2xl p-5">
          <p className="text-xs font-bold uppercase tracking-wide opacity-70">Foco da semana {n} · {foco.periodo}</p>
          <h3 className="summer-titulo mt-1 text-xl font-extrabold">{foco.tema}</h3>
          <p className="mt-1 text-sm">Disparo: {foco.disparo}</p>
        </article>
        <article className="rounded-2xl border bg-card p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Por que agora</p>
          <p className="mt-1 text-sm text-foreground">{conteudo.motivo}</p>
          <p className="mt-2 text-xs font-semibold text-muted-foreground">⚠️ {conteudo.aviso}</p>
        </article>
      </div>
    </div>
  );
}

/** Página "Campanha Summer 2027": mural, treino, quiz, cards, mensagens e prêmios. */
export default function CampanhaSummerPage() {
  const { ativo, movimento } = useSummer();
  const { user } = useAuth();
  const { hasRole, isAdmin, isDiretor } = useUserRole();
  const [params, setParams] = useSearchParams();
  const pedida = params.get("aba") as Aba | null;
  const aba: Aba = ABAS.some(([k]) => k === pedida) ? (pedida as Aba) : "visao";
  const perfil = isAdmin || isDiretor ? "direcao" : hasRole("gestor") ? "gerente" : hasRole("corretor") ? "corretor" : "outro";
  const { data: missao } = useMissaoSummer(ativo && perfil === "corretor" ? user?.id : undefined);

  if (!ativo) {
    return <p className="mx-auto max-w-xl p-10 text-center text-sm text-muted-foreground">A Campanha Summer 2027 acontece de 04/01 a 28/02/2027.</p>;
  }
  const trocar = (k: Aba) => setParams((p) => { const n = new URLSearchParams(p); n.set("aba", k); return n; }, { replace: true });
  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4">
      <header className="summer-raios relative overflow-hidden rounded-3xl p-6 pr-32 md:p-8 md:pr-56">
        <h1 className="summer-titulo text-2xl font-extrabold md:text-4xl">☀️ Campanha Summer 2027</h1>
        <p className="mt-1 text-sm md:text-base">Mural, treino, cards e mensagens da campanha.</p>
        <span className="summer-chip mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold md:text-sm">☀️ Faltam {diasAteFim()} dias para 28/02</span>
        <img src="/summer/homi_verao.webp" alt="" aria-hidden className={`pointer-events-none absolute -bottom-6 right-2 h-36 select-none md:right-8 md:h-52 ${movimento ? "summer-flutua" : ""}`} />
      </header>

      <div role="tablist" aria-label="Seções da campanha" className="flex flex-wrap gap-2">
        {ABAS.map(([k, rotulo]) => (
          <button key={k} type="button" role="tab" aria-selected={aba === k} onClick={() => trocar(k)}
            className={`summer-titulo rounded-full border px-4 py-2 text-sm font-bold transition-colors ${aba === k ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-muted"}`}>
            {rotulo}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {aba === "visao" && <VisaoGeral userId={user?.id} perfil={perfil} />}
        {aba === "mural" && <AbaMural />}
        {aba === "quiz" && <AbaQuiz />}
        {aba === "produtos" && <AbaProdutos />}
        {aba === "cards" && <AbaCards />}
        {aba === "mensagens" && <AbaMensagens />}
        {aba === "premios" && <AbaPremios vgv={perfil === "corretor" ? missao?.campanha.vgv_assinado : undefined} />}
        {aba === "equipe" && <AbaPremiosEquipe />}
      </div>
    </div>
  );
}
