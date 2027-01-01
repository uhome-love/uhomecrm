import { useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, Loader2, X } from "lucide-react";
import type { OAuthAuthorizationDetails } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import UhomeSalesLogo from "@/components/brand/UhomeSalesLogo";
import { AgentesConectados } from "@/components/conector/AgentesConectados";

const PODE = [
  "Ver quem você é e o seu cargo",
  "Ver o seu dia: leads parados, visitas e pendências",
  "Buscar um lead pelo nome",
];
const NAO_PODE = [
  "Alterar leads, etapas ou tarefas",
  "Enviar mensagens para clientes",
  "Ver leads fora do seu escopo",
];

type QuemSouEu = { nome?: string; cargo?: string; escopo?: string };

function Lista({ titulo, itens, pode }: { titulo: string; itens: string[]; pode: boolean }) {
  const Icone = pode ? Check : X;
  return (
    <div className="mt-5">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{titulo}</h2>
      <ul className="mt-1 divide-y divide-border">
        {itens.map((t) => (
          <li key={t} className="flex items-start gap-2.5 py-2.5 text-sm">
            <Icone aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${pode ? "text-success" : "text-destructive"}`} />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Tela "Conectar agente": consentimento do conector (somente leitura) e conexões ativas. */
export default function ConectarAgente() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [ocupado, setOcupado] = useState<"autorizar" | "cancelar" | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const voltarPara = "/auth?next=" + encodeURIComponent(location.pathname + location.search);

  const quem = useQuery({
    queryKey: ["conector", "quem-sou-eu", user?.id],
    enabled: !!user,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("mcp_quem_sou_eu");
      if (error) throw new Error(error.message);
      return (data ?? {}) as QuemSouEu;
    },
  });

  const pedido = useQuery({
    queryKey: ["conector", "pedido", authorizationId, user?.id],
    enabled: !!user && !!authorizationId,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    queryFn: async (): Promise<OAuthAuthorizationDetails | null> => {
      const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
      if (error) throw error;
      if (data && "authorization_id" in data) return data;
      // Já autorizado antes: a pessoa volta sozinha para o agente.
      if (data && "redirect_url" in data) window.location.href = data.redirect_url;
      return null;
    },
  });

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }
  if (!user) return <Navigate to={voltarPara} replace />;

  async function decidir(autorizar: boolean) {
    setOcupado(autorizar ? "autorizar" : "cancelar");
    setErroAcao(null);
    const opcoes = { skipBrowserRedirect: true };
    const { data, error } = autorizar
      ? await supabase.auth.oauth.approveAuthorization(authorizationId, opcoes)
      : await supabase.auth.oauth.denyAuthorization(authorizationId, opcoes);
    if (error || !data?.redirect_url) {
      setOcupado(null);
      setErroAcao(autorizar
        ? "Não foi possível autorizar agora. Tente de novo ou volte ao seu agente e conecte outra vez."
        : "Não foi possível cancelar agora. Você pode simplesmente fechar esta página: nada foi conectado.");
      return;
    }
    window.location.href = data.redirect_url;
  }

  async function trocarDeConta() {
    // Sai só deste aparelho: a saída geral encerraria também os agentes já conectados desta conta.
    await supabase.auth.signOut({ scope: "local" });
    window.location.href = voltarPara;
  }

  const cliente = pedido.data?.client?.name?.trim() || "O agente";
  const semFerramentas = quem.isError;

  return (
    <div className="min-h-screen bg-muted/40 px-4 py-8 text-foreground sm:py-12">
      <main className="mx-auto w-full max-w-[440px] space-y-4">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <UhomeSalesLogo height={26} />
          <h1 className="mt-4 font-display text-[22px] font-extrabold tracking-tight">Conectar agente</h1>

          {!authorizationId ? (
            <p className="mt-1.5 text-sm text-muted-foreground">
              Para conectar, comece pelo seu agente (Claude, GPT ou Muse): ele abre esta página pedindo a sua autorização.
              Abaixo estão os agentes que já têm acesso.
            </p>
          ) : (
            <p className="mt-1.5 text-sm text-muted-foreground">
              {pedido.data ? <><b className="font-semibold text-foreground">{cliente}</b> vai poder consultar o CRM em seu nome. </> : null}
              O agente lê apenas o que o seu cargo permite e não altera nada.
            </p>
          )}

          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2.5 text-sm">
            <span className="min-w-0 break-words">
              {authorizationId ? "Conectando como" : "Você entrou como"}{" "}
              <b className="font-semibold">{quem.data?.nome || user.email}</b>
              {quem.data?.cargo ? <b className="font-semibold"> · {quem.data.cargo}</b> : null}
            </span>
            <button type="button" onClick={trocarDeConta} className="shrink-0 text-[13px] font-semibold text-primary hover:underline">Trocar de conta</button>
          </div>
          {quem.data?.escopo && <p className="mt-1.5 text-xs text-muted-foreground">Seu alcance: {quem.data.escopo}</p>}

          {authorizationId && (
            <>
              <Lista titulo="O agente poderá" itens={PODE} pode />
              <Lista titulo="O agente não poderá" itens={NAO_PODE} pode={false} />

              {pedido.isLoading && (
                <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Conferindo o pedido de conexão...</p>
              )}
              {pedido.isError && (
                <p role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  Este pedido de conexão expirou. Volte ao seu agente e conecte de novo.
                </p>
              )}
              {semFerramentas && (
                <p role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  O seu perfil não tem consultas disponíveis para agentes. Fale com a direção antes de conectar.
                </p>
              )}
              {pedido.data && !semFerramentas && (
                <>
                  <p className="mt-4 text-xs text-muted-foreground">Você pode desconectar quando quiser; o acesso para na hora.</p>
                  {erroAcao && <p role="alert" className="mt-3 text-sm text-destructive">{erroAcao}</p>}
                  <Button className="mt-4 h-11 w-full text-[15px] font-semibold" disabled={!!ocupado || quem.isLoading} onClick={() => decidir(true)}>
                    {ocupado === "autorizar" ? <><Loader2 className="h-4 w-4 animate-spin" />Autorizando...</> : "Autorizar conexão"}
                  </Button>
                </>
              )}
              {pedido.data && (
                <Button variant="outline" className="mt-2 h-11 w-full text-[15px] font-semibold" disabled={!!ocupado} onClick={() => decidir(false)}>
                  {ocupado === "cancelar" ? "Cancelando..." : "Cancelar"}
                </Button>
              )}
            </>
          )}
        </div>

        <AgentesConectados userId={user.id} />
      </main>
    </div>
  );
}
