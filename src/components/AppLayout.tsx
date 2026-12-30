import { cn } from "@/lib/utils";
import UhomeLogo from "@/components/UhomeLogo";
import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import Sidebar from "@/components/layout/Sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useTheme } from "@/hooks/useTheme";
import { lazy, Suspense } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { User, Settings, LogOut, ChevronDown, Loader2, Users, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import NotificationBell from "@/components/notifications/NotificationBell";
import HomiHeaderButton from "@/components/homi/HomiHeaderButton";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { usePendingLeadAlert } from "@/hooks/usePendingLeadAlert";
import VisitaPendenteBloqueio from "@/components/visitas/VisitaPendenteBloqueio";
import ReengajamentoInteresseBloqueio from "@/components/reengajamento/ReengajamentoInteresseBloqueio";
import ComunicadoTarefas from "@/components/comunicados/ComunicadoTarefas";
import { useVendaRealtimeNotification } from "@/hooks/useVendaRealtimeNotification";
import { useWhatsAppNotifications } from "@/hooks/useWhatsAppNotifications";

import LeadAcceptanceDialog from "@/components/pipeline/LeadAcceptanceDialog";

import NewLeadBanner from "@/components/notifications/NewLeadBanner";
import TelefoneFaltandoBanner from "@/components/notifications/TelefoneFaltandoBanner";
import BackendHealthBanner from "@/components/system/BackendHealthBanner";
import GlobalSearch from "@/components/GlobalSearch";
import { Search } from "lucide-react";
import { HomiProvider } from "@/contexts/HomiContext";

import { useTabContext } from "@/contexts/TabContext";
import { PAGE_COMPONENTS } from "@/config/pageRegistry";
import TabBar from "@/components/layout/TabBar";
import PaginaNaoEncontrada from "@/components/layout/PaginaNaoEncontrada";
import { resolveRoute } from "@/config/pageRegistry";
import { normalizeLegacyPath } from "@/contexts/TabContext";
import { useLocation } from "react-router-dom";
import { FaixaLuzesNatal } from "@/natal/TemaNatal";
import { ComemoracaoVenda } from "@/natal/ComemoracaoVenda";
import { FaixaSummer, PreviaSummer } from "@/summer/TemaSummer";
import { ComemoracaoVendaSummer } from "@/summer/ComemoracaoVendaSummer";
import MobileBottomNav from "@/components/layout/mobile/MobileBottomNav";
import { useIsMobile } from "@/hooks/use-mobile";
const homiMascot = "/images/homi-mascot-official.png";

const HomiProactiveAlert = lazy(() => import("@/components/homi/HomiProactiveAlert"));

// Detect arena-mode or arena-session class on body reactively
function useArenaMode() {
  const isFullscreen = useSyncExternalStore(
    (cb) => {
      const observer = new MutationObserver(cb);
      observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
      return () => observer.disconnect();
    },
    () => document.body.classList.contains("arena-mode")
  );
  const isSession = useSyncExternalStore(
    (cb) => {
      const observer = new MutationObserver(cb);
      observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
      return () => observer.disconnect();
    },
    () => document.body.classList.contains("arena-session")
  );
  return { isFullscreen, isSession };
}

/** Arena auto-collapse removed — sidebar stays open during arena sessions */

type SidebarRole = "admin" | "diretor" | "gestor" | "corretor" | "backoffice" | "rh";

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const { isAdmin, isDiretor, isGestor, isBackoffice, isRh, isCorretor, rolesUnavailable } = useUserRole();
  const { theme, toggle: onThemeToggle } = useTheme();
  useVendaRealtimeNotification();
  useWhatsAppNotifications();
  
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [cargoLabel, setCargoLabel] = useState("");
  const { pendingLead, showDialog, closeDialog, refresh: refreshPending } = usePendingLeadAlert();
  const { isFullscreen, isSession } = useArenaMode();
  const { tabs, activeTabId } = useTabContext();
  const isMobile = useIsMobile();


  // Derive role for the new Sidebar.
  // Diretora Comercial (diretor) tem visão executiva própria, abaixo do CEO e
  // acima do gestor. Mantém os papéis de gestão por baixo, mas a identidade é diretora.
  const sidebarRole: SidebarRole = isBackoffice
    ? "backoffice"
    : isAdmin
    ? "admin"
    : isRh
    ? "rh"
    : isDiretor
    ? "diretor"
    : isGestor
    ? "gestor"
    : "corretor";


  const fetchProfile = useCallback(() => {
    if (!user) return;
    supabase.from("profiles").select("nome, avatar_url, avatar_gamificado_url, cargo").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data?.nome) setNome(data.nome);
      const url = data?.avatar_url || (data as any)?.avatar_gamificado_url || null;
      setAvatarUrl(url);
      // Use role from useUserRole as primary signal, profile.cargo as secondary
      if (isBackoffice) {
        setCargoLabel("Backoffice · 💜 Admin");
      } else if (isAdmin) {
        setCargoLabel("Admin · 👑 CEO");
      } else if (isRh) {
        setCargoLabel("RH · 💚 Carol");
      } else if (isDiretor) {
        setCargoLabel("Diretora Comercial · 💼");
      } else if (isGestor) {
        setCargoLabel("Gerente");
      } else if (rolesUnavailable) {
        // Roles indisponíveis por falha de rede — NÃO rebaixar para "Corretor".
        // Mantém o label atual (se existir) ou mostra placeholder neutro.
        setCargoLabel((prev) => prev || "—");
      } else {
        const c = (data as any)?.cargo || "";
        const labelMap: Record<string, string> = {
          backoffice: "Backoffice · 💜 Admin",
          admin: "Admin · 👑 CEO",
          gerente: "Gerente",
          corretor: "Corretor",
          rh: "RH · 💚 Carol",
        };
        setCargoLabel(labelMap[c] || c || "Corretor");
      }
    });
  }, [user, isAdmin, isDiretor, isGestor, isBackoffice, isRh, rolesUnavailable]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  useEffect(() => {
    const handler = () => fetchProfile();
    window.addEventListener("profile-updated", handler);
    return () => window.removeEventListener("profile-updated", handler);
  }, [fetchProfile]);

  const location = useLocation();
  // Compute user initials
  const userInitials = nome
    ? nome.trim().split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : user?.email?.slice(0, 2).toUpperCase() || "U";

  const rotaInexistente = (() => {
    const p = normalizeLegacyPath(location.pathname).split("?")[0];
    if (p === "/" || p === "/index" || p === "/index.html") return false;
    return !resolveRoute(p);
  })();

  return (
    <SidebarProvider defaultOpen>
      <HomiProvider>
        <div className="flex h-screen overflow-hidden w-full shell-canvas">
          <Sidebar
              role={sidebarRole}
              userId={user?.id}
              userName={nome || user?.email?.split("@")[0] || "Usuário"}
              userRole={cargoLabel}
              userInitials={userInitials}
              theme={theme}
              onThemeToggle={onThemeToggle}
              showCampaigns={sidebarRole === "admin" || sidebarRole === "gestor"}
            />
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <FaixaLuzesNatal />
            <ComemoracaoVenda />
            <PreviaSummer />
            <FaixaSummer />
            <ComemoracaoVendaSummer />
            <header
              className={cn(
                "h-14 flex items-center justify-between gap-4 sticky top-0 z-50 px-4 shell-header"
              )}
              // Área de segurança (notch/barra de status): em aparelho com notch a
              // --sat > 0 e o cabeçalho cresce p/ não ficar escondido; em desktop/sem
              // notch a --sat = 0 e nada muda. Depende de viewport-fit=cover no index.html.
              style={{ paddingTop: "var(--sat)", height: "calc(3.5rem + var(--sat))" }}
            >
              <div className="flex items-center gap-3 shrink-0">
                <SidebarTrigger title="Recolher ou abrir o menu" className="hidden md:inline-flex text-muted-foreground hover:text-foreground" />
                <div className="relative flex items-center md:hidden">
                  <UhomeLogo size="md" />
                </div>
                {(isFullscreen || isSession) && (
                  <span className="hidden md:flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "rgba(34,197,94,0.15)", color: "#4ade80", border: "1px solid rgba(34,197,94,0.3)" }}>
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                    ⚡ Modo Arena
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
                className="shell-search hidden sm:flex flex-1 max-w-[520px] mx-auto items-center gap-2.5 h-10 px-3.5 rounded-xl text-left"
              >
                <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="flex-1 truncate text-[13px] text-muted-foreground">Buscar clientes, visitas, corretores…</span>
                <kbd className="shell-kbd pointer-events-none inline-flex h-6 items-center rounded-md px-1.5 font-mono text-[10.5px] font-medium">⌘K</kbd>
              </button>

              <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label="Buscar clientes"
                onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
                className="sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-[hsl(var(--shell-nav-hover))]"
              >
                <Search className="h-5 w-5" />
              </button>
              <HomiHeaderButton />
              <NotificationBell />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                   <Button variant="ghost" className="flex items-center gap-2.5 h-10 pl-1.5 pr-2.5 rounded-xl hover:bg-[hsl(var(--shell-nav-hover))]">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={nome || "Avatar"}
                        className="rounded-full object-cover shrink-0 ring-2 ring-primary/30"
                        style={{ width: 32, height: 32 }}
                      />
                    ) : (
                      <div
                        className="flex items-center justify-center rounded-full font-bold bg-primary text-primary-foreground text-[11px] shrink-0"
                        style={{ width: 32, height: 32 }}
                      >
                        {nome ? nome.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : <User className="h-4 w-4" />}
                      </div>
                    )}
                    <div className="text-left hidden sm:block">
                      <p className="leading-tight text-foreground text-[13px] font-semibold">
                        {nome || user?.email?.split("@")[0]}
                      </p>
                      <p className="leading-tight text-muted-foreground text-[11.5px]">{cargoLabel}</p>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 hidden sm:block text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold">{nome || "Usuário"}</p>
                    <p className="text-xs text-muted-foreground">{cargoLabel}</p>
                  </div>
                  <DropdownMenuSeparator />
                  {(isAdmin || isGestor) && (
                    <DropdownMenuItem onSelect={() => navigate("/meu-time")} className="text-xs gap-2 cursor-pointer">
                      <Users className="h-3.5 w-3.5" /> Meu Time
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onSelect={() => navigate("/configuracoes")} className="text-xs gap-2 cursor-pointer">
                    <Settings className="h-3.5 w-3.5" /> Configurações
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={async (e) => {
                      e.preventDefault();
                      toast.success("Limpando cache e recarregando…");
                      try {
                        // 1. sessionStorage inteiro
                        sessionStorage.clear();
                        // 2. localStorage: limpa chaves uhome:* exceto auth
                        const toRemove: string[] = [];
                        for (let i = 0; i < localStorage.length; i++) {
                          const k = localStorage.key(i);
                          if (!k) continue;
                          if (k.startsWith("uhome:") && !k.startsWith("uhome:auth:")) toRemove.push(k);
                          if (k.startsWith("react-query") || k.includes("REACT_QUERY")) toRemove.push(k);
                        }
                        toRemove.forEach(k => localStorage.removeItem(k));
                        // 3. Cache Storage do SW
                        if ("caches" in window) {
                          const keys = await caches.keys();
                          await Promise.all(keys.map(k => caches.delete(k)));
                        }
                        // 4. Pede SW para sair de skipWaiting
                        if ("serviceWorker" in navigator) {
                          const regs = await navigator.serviceWorker.getRegistrations();
                          regs.forEach(r => r.active?.postMessage({ type: "SKIP_WAITING" }));
                        }
                      } catch (err) {
                        console.warn("[clear-cache] falha parcial", err);
                      } finally {
                        // 5. Hard reload com flag de recovery
                        const url = new URL(window.location.href);
                        url.searchParams.set("_recover", "cache");
                        url.searchParams.set("t", String(Date.now()));
                        window.location.replace(url.toString());
                      }
                    }}
                    className="text-xs gap-2 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Limpar cache e recarregar
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={signOut} className="text-xs gap-2 text-destructive cursor-pointer">
                    <LogOut className="h-3.5 w-3.5" /> Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              </div>
            </header>
            <TelefoneFaltandoBanner />

            {!isMobile && <TabBar unknownRoute={rotaInexistente} />}
            
            <main className="flex-1 overflow-hidden min-w-0 min-h-0 relative shell-canvas">
              {rotaInexistente && <PaginaNaoEncontrada />}
              {tabs.map(tab => {
                const Comp = PAGE_COMPONENTS[tab.componentKey];
                if (!Comp) return null;
                const isActiveTab = tab.id === activeTabId;
                return (
                  <div
                    key={tab.id}
                    className={cn(
                      "absolute inset-0 overflow-y-auto overflow-x-hidden",
                      !tab.noPadding && "px-4 pt-4 pb-6 sm:px-6 lg:px-8 lg:pt-6 lg:pb-8"
                    )}
                    style={{ display: isActiveTab && !rotaInexistente ? 'block' : 'none', paddingBottom: isMobile ? "calc(6rem + var(--sab))" : undefined }}
                  >
                    <ErrorBoundary module={tab.componentKey}>
                      <Suspense fallback={<div className="flex items-center justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
                        <Comp />
                      </Suspense>
                    </ErrorBoundary>
                  </div>
                );
              })}
            </main>
          </div>
        </div>
        <ErrorBoundary>
          <Suspense fallback={null}>
            {/* Balão flutuante do HOMI removido — a conversa vive em /homi */}
            <HomiProactiveAlert />
          </Suspense>
        </ErrorBoundary>

        <LeadAcceptanceDialog
          lead={pendingLead}
          open={showDialog}
          onClose={closeDialog}
          onResult={refreshPending}
        />
        {isCorretor && !isAdmin && !isDiretor && !isGestor && <ReengajamentoInteresseBloqueio />}
        {isCorretor && !isAdmin && !isDiretor && !isGestor && <VisitaPendenteBloqueio />}
        {isCorretor && !isAdmin && !isDiretor && !isGestor && <ComunicadoTarefas />}
        {isMobile && !isFullscreen && <MobileBottomNav role={sidebarRole} />}
        <NewLeadBanner />
        <GlobalSearch />
        <BackendHealthBanner />
        
      </HomiProvider>
    </SidebarProvider>
  );
}
