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
  { titulo: "Visitas na semana", valor: "1 de 2", detalhe: "realizadas", icon: Target, destino: "/agenda-visitas" },
];

export default function HomiBriefingCards() {
  const navigate = useNavigate();
  return (
    <section aria-labelledby="briefing-titulo">
      <h2 id="briefing-titulo" className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Briefing do dia</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {CARTOES.map(({ titulo, valor, detalhe, icon: Icon, destino, alerta }) => (
          <button
            key={titulo}
            type="button"
            onClick={() => navigate(destino)}
            className="rounded-xl border bg-card px-3 py-2 text-left transition-colors duration-fast hover:border-homi-border hover:bg-homi-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon className="h-4 w-4 text-homi-text" aria-hidden />
              <span className="truncate">{titulo}</span>
            </div>
            <p className={`text-xl font-bold ${alerta ? "text-destructive" : "text-homi-text"}`}>{valor}</p>
            <p className="truncate text-xs text-muted-foreground">{detalhe}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
