import { todayBRT } from "@/lib/brtTime";
import { useMuralSummer } from "../useMuralSummer";
import { lugaresNoMural } from "../mural";
import { corDaEquipe, guardaSol } from "../config";
import { AvatarChapeu } from "../AvatarChapeu";
import { nomeCurto } from "../missao";

/** Mural das vendas: lugares na areia com um guarda-sol por venda e os cartões embaixo. Sem valores. */
export function AbaMural() {
  const { data, isLoading, isError } = useMuralSummer();
  if (isLoading) return <div className="h-64 animate-pulse rounded-3xl bg-muted" />;
  if (isError) return <p className="rounded-2xl border bg-card p-6 text-sm text-destructive">Não foi possível carregar o mural. Tente de novo em instantes.</p>;
  const vendas = data ?? [];
  const lugares = lugaresNoMural(vendas.length);
  const hoje = todayBRT();
  // Guarda-sóis na ordem em que as vendas aconteceram.
  const naOrdem = [...vendas].reverse();
  return (
    <div className="space-y-5">
      <div className="summer-mural rounded-3xl p-4 md:p-6" role="img" aria-label={`Mural com ${vendas.length} guarda-sóis de ${lugares} lugares`}>
        <div className="grid grid-cols-6 gap-2 sm:grid-cols-9 md:grid-cols-12 md:gap-3">
          {Array.from({ length: lugares }).map((_, i) => {
            const v = naOrdem[i];
            return v
              ? <img key={v.negocio_id} src={guardaSol(corDaEquipe(v.gerente_id))} alt="" title={`${v.empreendimento}${v.equipe ? ` · ${v.equipe}` : ""}`} className="aspect-square w-full drop-shadow" />
              : <span key={`vaga-${i}`} className="summer-vaga block aspect-square w-full" />;
          })}
        </div>
      </div>

      {vendas.length === 0 ? (
        <p className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">O primeiro guarda-sol do mural ainda está por vir. Bora abrir a temporada ☀️</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {vendas.map((v) => {
            const doDia = v.data_assinatura === hoje;
            const parceria = v.corretores.length > 1;
            const primeiro = v.corretores[0];
            return (
              <article key={v.negocio_id} className={`relative rounded-2xl border p-4 pt-12 text-center ${doDia ? "summer-areia border-[#FFC23D]" : "bg-card"}`}>
                {(doDia || parceria) && (
                  <span className="summer-chip absolute left-3 top-3 rounded-full px-2 py-0.5 text-[11px] font-bold">{doDia ? "Venda do dia" : "Parceria"}</span>
                )}
                <img src={guardaSol(corDaEquipe(v.gerente_id))} alt="" aria-hidden className="absolute right-3 top-3 h-7 w-7" />
                <AvatarChapeu nome={primeiro?.nome ?? "Uhome"} foto={primeiro?.foto} tamanho={88} />
                <p className="summer-titulo mt-3 text-sm font-extrabold">{v.corretores.map((c) => nomeCurto(c.nome)).join(" & ") || "Uhome"}</p>
                {v.equipe && <p className="text-xs opacity-70">{v.equipe}</p>}
                <p className="mt-1 text-sm font-semibold">{v.empreendimento}</p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
