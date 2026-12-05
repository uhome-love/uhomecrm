import { useNavigate } from "react-router-dom";
import { CalendarCheck, ClipboardEdit, ListChecks, Sparkles, Clock, Target, type LucideIcon } from "lucide-react";

// Fase 1 do protótipo: números de exemplo (sem banco).
interface Cartao { titulo: string; valor: string; detalhe: string; icon: LucideIcon; destino: string; alerta?: boolean }

const CARTOES: Cartao[] = [
  { titulo: "Tarefas hoje", valor: "6", detalhe: "2 atrasadas", icon: ListChecks, destino: "/tarefas", alerta: true },
  { titulo: "Visitas para realizar", valor: "2", detalhe: "próxima às 15h", icon: CalendarCheck, destino: "/agenda-visitas" },
  { titulo: "Visitas para registrar", valor: "1", detalhe: "resultado pendente", icon: ClipboardEdit, destino: "/agenda-visitas", alerta: true },
  { titulo: "Leads novos", valor: "3", detalhe: "aguardando contato", icon: Sparkles, destino: "/pipeline-leads" },
  { titulo: "Desatualizados", valor: "8", detalhe: "sem ação há +7 dias", icon: Clock, destino: "/pipeline-leads" },
  { titulo: "Roleta", valor: "Faltam 1", detalhe: "visita para credenciar", icon: Target, destino: "/corretor" },
];

export default function HomiBriefingCards() {
  const navigate = useNavigate();
  return (
    <section aria-labelledby="briefing-titulo">
      <h2 id="briefing-titulo" className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Briefing do dia</h2>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
        {CARTOES.map(({ titulo, valor, detalhe, icon: Icon, destino, alerta }) => (
          <button
            key={titulo}
            type="button"
            onClick={() => navigate(destino)}
            className="rounded-xl border bg-card p-3 text-left transition-colors duration-fast hover:border-homi-border hover:bg-homi-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon className="h-4 w-4 text-homi-text" aria-hidden />
              <span className="truncate">{titulo}</span>
            </div>
            <p className={`mt-1 text-2xl font-bold ${alerta ? "text-destructive" : "text-foreground"}`}>{valor}</p>
            <p className="truncate text-xs text-muted-foreground">{detalhe}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
