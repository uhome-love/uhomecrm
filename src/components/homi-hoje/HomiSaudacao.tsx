import homiMascot from "@/assets/homi-mascot-3d.png";
import { useDailyMotivation } from "@/hooks/useCorretorDailyStats";
import { saudacaoBRT, usePrimeiroNome } from "./useHomiSaudacao";

export default function HomiSaudacao() {
  const primeiroNome = usePrimeiroNome();
  const motivation = useDailyMotivation();
  const data = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long" });

  return (
    <section className="flex items-center gap-3 px-1">
      <img src={homiMascot} alt="Homi" className="h-11 w-11 shrink-0 object-contain md:h-12 md:w-12" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h1 className="text-lg font-bold leading-tight text-foreground md:text-xl">{saudacaoBRT()}, {primeiroNome}!</h1>
          <span className="text-xs capitalize text-muted-foreground">{data}</span>
        </div>
        <p className="truncate text-sm italic text-homi-text">"{motivation}"</p>
      </div>
    </section>
  );
}
