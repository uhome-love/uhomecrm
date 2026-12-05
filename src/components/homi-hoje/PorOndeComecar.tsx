import { ChevronRight } from "lucide-react";
import { toast } from "sonner";

// Fase 1 do protótipo: leads de exemplo. Na fase 2 o clique abre o Lead Detail real.
const LEADS = [
  { id: "mock-1", nome: "Mariana Souza", etapa: "Visita", motivo: "Visita de ontem sem resultado registrado" },
  { id: "mock-2", nome: "Carlos Pereira", etapa: "Visita", motivo: "Visita hoje às 15h — confirmar presença" },
  { id: "mock-3", nome: "Fernanda Lima", etapa: "Novo Lead", motivo: "Lead novo há 40 min, ainda sem contato" },
  { id: "mock-4", nome: "Roberto Alves", etapa: "Atendimento", motivo: "Tarefa de retorno atrasada desde ontem" },
  { id: "mock-5", nome: "Juliana Costa", etapa: "Aquecimento", motivo: "Sem ação há 9 dias" },
];

export default function PorOndeComecar() {
  return (
    <section aria-labelledby="comecar-titulo" className="rounded-xl border bg-card p-3 md:p-4">
      <h2 id="comecar-titulo" className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Por onde começar</h2>
      <ol className="divide-y">
        {LEADS.map((l, i) => (
          <li key={l.id}>
            <button
              type="button"
              onClick={() => toast.info(`Protótipo: aqui abriria a ficha de ${l.nome}`)}
              className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-muted/50"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-homi-soft text-sm font-bold text-homi-text">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{l.nome} <span className="font-normal text-muted-foreground">· {l.etapa}</span></span>
                <span className="block truncate text-xs text-muted-foreground">{l.motivo}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
