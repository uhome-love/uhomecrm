import { posVisitaDesatualizada } from "@/lib/posVisita";

export function SituacaoDesatualizada({ flags, ultimoContato }: { flags: unknown; ultimoContato?: string | null }) {
  if (!posVisitaDesatualizada(flags, ultimoContato)) return null;
  return <span className="inline-flex rounded-md bg-warning/10 px-1.5 py-0.5 text-[11px] font-medium text-warning" title="Situação registrada há pelo menos 3 dias, sem novo contato">Situação desatualizada · 3 dias</span>;
}