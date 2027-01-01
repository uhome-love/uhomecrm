import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatBRT } from "@/lib/brtTime";

const CHAVE = ["conector", "agentes-conectados"] as const;

/** Conexões de agente ativas da pessoa logada, com a ação de revogar. */
export function AgentesConectados({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const [alvo, setAlvo] = useState<{ id: string; nome: string } | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [...CHAVE, userId],
    staleTime: 0,
    gcTime: 0,
    queryFn: async () => {
      const { data, error } = await supabase.auth.oauth.listGrants();
      if (error) throw error;
      return data ?? [];
    },
  });

  const revogar = useMutation({
    mutationFn: async (clientId: string) => {
      const { error } = await supabase.auth.oauth.revokeGrant({ clientId });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Conexão revogada. O agente perdeu o acesso.");
      setAlvo(null);
      queryClient.invalidateQueries({ queryKey: CHAVE });
    },
    onError: () => toast.error("Não foi possível revogar agora. Tente de novo."),
  });

  return (
    <section aria-labelledby="agentes-conectados-titulo" className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <h2 id="agentes-conectados-titulo" className="font-display text-base font-bold">Agentes conectados</h2>
      <p className="mt-1 text-[13px] text-muted-foreground">
        Revogar corta o acesso na hora. Se o seu perfil for inativado, o acesso também para.
      </p>

      {isLoading && (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Carregando conexões...</p>
      )}
      {isError && (
        <p className="mt-4 text-sm text-destructive">
          Não foi possível carregar as conexões.{" "}
          <button type="button" onClick={() => refetch()} className="font-semibold underline">Tentar de novo</button>
        </p>
      )}
      {data && data.length === 0 && <p className="mt-4 text-sm text-muted-foreground">Nenhum agente conectado.</p>}
      {data && data.length > 0 && (
        <ul className="mt-3 divide-y divide-border">
          {data.map((g) => (
            <li key={g.client.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{g.client.name || "Agente sem nome"}</p>
                <p className="text-xs text-muted-foreground">Conectado em {formatBRT(g.granted_at, "dd/MM/yyyy")} às {formatBRT(g.granted_at, "HH:mm")} · somente leitura</p>
              </div>
              <Button
                variant="outline" size="sm"
                className="shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                aria-label={`Revogar ${g.client.name || "agente"}`}
                onClick={() => setAlvo({ id: g.client.id, nome: g.client.name || "este agente" })}
              >
                Revogar
              </Button>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={!!alvo} onOpenChange={(aberto) => { if (!aberto && !revogar.isPending) setAlvo(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revogar {alvo?.nome}?</AlertDialogTitle>
            <AlertDialogDescription>
              O agente perde o acesso ao CRM na hora. Para usar de novo, será preciso conectar outra vez.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={revogar.isPending}>Voltar</AlertDialogCancel>
            <AlertDialogAction
              disabled={revogar.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => { e.preventDefault(); if (alvo) revogar.mutate(alvo.id); }}
            >
              {revogar.isPending ? "Revogando..." : "Revogar acesso"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
