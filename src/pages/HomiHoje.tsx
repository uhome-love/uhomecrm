import HomiSaudacao from "@/components/homi-hoje/HomiSaudacao";
import HomiBriefingCards from "@/components/homi-hoje/HomiBriefingCards";
import PorOndeComecar from "@/components/homi-hoje/PorOndeComecar";
import HomiConversaEmbutida from "@/components/homi-hoje/HomiConversaEmbutida";
import RoletaTurnoCard from "@/components/corretor/rotina/RoletaTurnoCard";

// Protótipo "HOMI Hoje" (Fase 1, dados de exemplo). Não substitui /corretor.
export default function HomiHoje() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 p-3 pb-24 md:p-6">
      <HomiSaudacao />
      <HomiBriefingCards />
      <div className="grid gap-4 lg:grid-cols-2">
        <PorOndeComecar />
        <HomiConversaEmbutida />
      </div>
      <RoletaTurnoCard />
    </div>
  );
}
