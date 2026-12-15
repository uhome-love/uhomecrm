import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, MessageSquare, Pencil, Plus, Trash2 } from "lucide-react";
import { TIPOS_CONVERSA, dataBR, iniciais, tipoInfo, type Pasta } from "@/lib/rhConversas";
import { formatBRT } from "@/lib/brtTime";
import type { RhConversa } from "@/hooks/useRhConversas";

interface Props {
  pasta: Pasta<RhConversa>;
  onVoltar: () => void;
  onNova: () => void;
  onEditar: (c: RhConversa) => void;
  onApagar: (c: RhConversa) => void;
}

export function PastaAberta({ pasta, onVoltar, onNova, onEditar, onApagar }: Props) {
  const [tipo, setTipo] = useState("todos");
  const { pessoa, conversas } = pasta;
  const visiveis = tipo === "todos" ? conversas : conversas.filter((c) => c.tipo === tipo);
  const proxima = conversas.map((c) => c.proxima_conversa).filter(Boolean).sort().pop();

  return (
    <section className="rounded-xl border bg-card" aria-label={`Pasta de ${pessoa.nome}`}>
      <div className="space-y-3 border-b p-4">
        <button type="button" onClick={onVoltar} className="flex items-center gap-1 text-sm font-semibold text-primary md:hidden">
          <ChevronLeft className="h-4 w-4" /> Voltar para as pastas
        </button>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {iniciais(pessoa.nome)}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-foreground">{pessoa.nome}</h2>
              <p className="text-xs text-muted-foreground">
                {[
                  pessoa.grupo === "gerente" ? "Gestão" : "Corretor(a)",
                  pessoa.equipe && pessoa.equipe !== pessoa.nome ? `Equipe ${pessoa.equipe}` : null,
                  `${conversas.length} ${conversas.length === 1 ? "conversa" : "conversas"}`,
                  proxima ? `próxima em ${dataBR(proxima)}` : null,
                  pessoa.ativo ? null : "desligado(a)",
                ].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger className="h-10 w-[150px]" aria-label="Filtrar por tipo"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os tipos</SelectItem>
                {TIPOS_CONVERSA.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button onClick={onNova} className="h-10 flex-1 gap-1 sm:flex-none">
              <Plus className="h-4 w-4" /> Nova conversa
            </Button>
          </div>
        </div>
      </div>

      {visiveis.length === 0 ? (
        <div className="p-10 text-center">
          <MessageSquare className="mx-auto mb-2 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            {conversas.length === 0 ? "Nenhuma conversa registrada nesta pasta" : "Nenhuma conversa deste tipo"}
          </p>
        </div>
      ) : (
        <ul className="divide-y">
          {visiveis.map((c) => {
            const t = tipoInfo(c.tipo);
            return (
              <li key={c.id} className="space-y-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums text-foreground">{dataBR(c.data_conversa)}</span>
                    <Badge variant="outline" className={t.classe}>{t.label}</Badge>
                    {c.updated_at && (
                      <span className="text-xs text-muted-foreground">editado em {formatBRT(c.updated_at, "dd/MM")}</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="h-9 gap-1" onClick={() => onEditar(c)}>
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </Button>
                    <Button variant="outline" size="sm" className="h-9 gap-1 text-destructive hover:text-destructive" onClick={() => onApagar(c)}>
                      <Trash2 className="h-3.5 w-3.5" /> Apagar
                    </Button>
                  </div>
                </div>
                {c.resumo && <p className="whitespace-pre-wrap rounded-lg bg-muted p-3 text-sm text-foreground">{c.resumo}</p>}
                {c.proximos_passos && (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Combinados</p>
                    <p className="whitespace-pre-wrap text-sm text-foreground">{c.proximos_passos}</p>
                  </div>
                )}
                {c.proxima_conversa && (
                  <p className="text-sm text-foreground">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Próxima conversa</span>{" "}
                    {dataBR(c.proxima_conversa)}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
