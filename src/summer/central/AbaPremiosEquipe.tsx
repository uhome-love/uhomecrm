import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useSummer } from "../useSummer";
import { META_EQUIPE, corDaEquipe, guardaSol } from "../config";
import { usePremiosEquipe, usePremiosEquipeAcoes, type PremioEquipe, type PremioForm } from "./usePremiosEquipe";

const VAZIO: PremioForm = { titulo: "", descricao: "", criterio: "" };

function Formulario({ aberto, onFechar, inicial, onSalvar, salvando }: {
  aberto: boolean; onFechar: () => void; inicial: PremioEquipe | null; onSalvar: (f: PremioForm) => void; salvando: boolean;
}) {
  const [f, setF] = useState<PremioForm>(VAZIO);
  useEffect(() => {
    if (aberto) setF(inicial ? { titulo: inicial.titulo, descricao: inicial.descricao ?? "", criterio: inicial.criterio ?? "" } : VAZIO);
  }, [aberto, inicial]);
  return (
    <Dialog open={aberto} onOpenChange={(v) => !v && onFechar()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{inicial ? "Editar prêmio da equipe" : "Novo prêmio da equipe"}</DialogTitle>
          <DialogDescription>Só a sua equipe, a diretora e o admin veem este prêmio.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div><Label htmlFor="premio-titulo">Prêmio</Label>
            <Input id="premio-titulo" maxLength={120} value={f.titulo} placeholder="Ex.: Jantar para dois" onChange={(e) => setF({ ...f, titulo: e.target.value })} /></div>
          <div><Label htmlFor="premio-criterio">Como ganha</Label>
            <Input id="premio-criterio" maxLength={300} value={f.criterio} placeholder="Ex.: Quem realizar mais visitas em janeiro" onChange={(e) => setF({ ...f, criterio: e.target.value })} /></div>
          <div><Label htmlFor="premio-descricao">Detalhes (opcional)</Label>
            <Textarea id="premio-descricao" maxLength={600} rows={3} value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} /></div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onFechar}>Cancelar</Button>
          <Button disabled={!f.titulo.trim() || salvando} onClick={() => onSalvar(f)}>{salvando ? "Salvando..." : "Salvar"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Prêmios da equipe: o gerente cria, edita e encerra os dele; o corretor vê os da própria equipe; admin e diretora veem todos. */
export function AbaPremiosEquipe() {
  const { ativo } = useSummer();
  const { user } = useAuth();
  const { hasRole } = useUserRole();
  const gerente = hasRole("gestor");
  const { data, isLoading, isError } = usePremiosEquipe(ativo);
  const { criar, editar, encerrar } = usePremiosEquipeAcoes(user?.id);
  const [form, setForm] = useState<{ aberto: boolean; item: PremioEquipe | null }>({ aberto: false, item: null });

  const salvar = (f: PremioForm) => {
    const acao = form.item ? editar.mutateAsync({ id: form.item.id, ...f }) : criar.mutateAsync(f);
    acao.then(() => { toast.success("Prêmio salvo."); setForm({ aberto: false, item: null }); })
      .catch(() => toast.error("Não foi possível salvar o prêmio."));
  };

  if (isLoading) return <div className="h-40 animate-pulse rounded-3xl bg-muted" />;
  if (isError) return <p className="rounded-2xl border bg-card p-6 text-sm text-destructive">Não foi possível carregar os prêmios. Tente de novo em instantes.</p>;
  const premios = data ?? [];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Prêmios próprios de cada equipe, além dos prêmios da campanha.</p>
        {gerente && <Button onClick={() => setForm({ aberto: true, item: null })}><Plus className="mr-1.5 h-4 w-4" />Novo prêmio</Button>}
      </div>
      {premios.length === 0 ? (
        <p className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          {gerente ? "Sua equipe ainda não tem prêmio próprio. Crie o primeiro." : "Nenhum prêmio de equipe por enquanto."}
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {premios.map((p) => {
            const meu = gerente && p.gerente_id === user?.id;
            const encerrado = p.status === "encerrado";
            return (
              <article key={p.id} className={`rounded-2xl border bg-card p-4 ${encerrado ? "opacity-70" : ""}`}>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                  <img src={guardaSol(corDaEquipe(p.gerente_id))} alt="" aria-hidden className="h-4 w-4" />
                  Equipe {META_EQUIPE[p.gerente_id]?.nome ?? "—"}{encerrado ? " · encerrado" : ""}
                </p>
                <h3 className="summer-titulo mt-1 text-lg font-extrabold text-foreground">{p.titulo}</h3>
                {p.criterio && <p className="text-sm font-semibold text-foreground">{p.criterio}</p>}
                {p.descricao && <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{p.descricao}</p>}
                {meu && !encerrado && (
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setForm({ aberto: true, item: p })}><Pencil className="mr-1.5 h-3.5 w-3.5" />Editar</Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button size="sm" variant="ghost">Encerrar</Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Encerrar “{p.titulo}”?</AlertDialogTitle>
                          <AlertDialogDescription>O prêmio continua visível para a equipe como encerrado e não pode mais ser editado.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => encerrar.mutateAsync(p.id).then(() => toast.success("Prêmio encerrado.")).catch(() => toast.error("Não foi possível encerrar."))}>Encerrar</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      <Formulario aberto={form.aberto} inicial={form.item} onFechar={() => setForm({ aberto: false, item: null })} onSalvar={salvar} salvando={criar.isPending || editar.isPending} />
    </div>
  );
}
