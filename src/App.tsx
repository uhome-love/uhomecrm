import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MotionConfig } from "framer-motion";
// @ts-ignore - QueryClient is exported in @tanstack/react-query v5
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { persistOptions } from "@/lib/queryPersist";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { DateFilterProvider } from "@/contexts/DateFilterContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleProtectedRoute from "@/components/RoleProtectedRoute";
import RoleHomeRedirect from "@/components/RoleHomeRedirect";

import { TabProvider } from "@/contexts/TabContext";
import { lazy, Suspense } from "react";
import { PageTrackingProvider } from "@/components/PageTrackingProvider";
import { Loader2 } from "lucide-react";
import { CarregandoNatal } from "@/natal/CarregandoNatal";
import { isNatal } from "@/natal/config";
import { CarregandoSummer } from "@/summer/CarregandoSummer";
import { isSummer } from "@/summer/config";

// Retry wrapper for lazy imports — handles stale chunk errors after deployments
function lazyRetry(factory: () => Promise<any>) {
  return lazy(() =>
    factory().catch(async (err) => {
      const msg = String(err?.message || err);
      const isChunkErr =
        /Importing a module script failed|Failed to fetch dynamically imported module|Loading chunk|ChunkLoadError/i.test(msg);
      if (!isChunkErr) throw err;

      const key = "chunk_reload_at";
      const last = Number(sessionStorage.getItem(key) || "0");
      const now = Date.now();
      if (now - last > 30_000) {
        sessionStorage.setItem(key, String(now));
        try {
          if ("caches" in window) {
            const names = await caches.keys();
            await Promise.all(names.map((n) => caches.delete(n)));
          }
        } catch {}
        const url = new URL(window.location.href);
        url.searchParams.set("_v", String(now));
        window.location.replace(url.toString());
        return new Promise(() => {});
      }
      throw err;
    })
  );
}

// Only public/unprotected pages need lazy imports here
// All protected pages are loaded via pageRegistry.ts
const AppLayout = lazyRetry(() => import("@/components/AppLayout"));
const Auth = lazyRetry(() => import("./pages/Auth"));
const NotFound = lazyRetry(() => import("./pages/NotFound"));
const Welcome = lazyRetry(() => import("./pages/Welcome"));
const VisitaConfirmacao = lazyRetry(() => import("./pages/VisitaConfirmacao"));
const ReferralPage = lazyRetry(() => import("./pages/ReferralPage"));
const VitrinePage = lazyRetry(() => import("./pages/VitrinePage"));
const ImovelPage = lazyRetry(() => import("./pages/ImovelPage"));
const VagaPage = lazyRetry(() => import("./pages/VagaPage"));

const PrivacidadePage = lazyRetry(() => import("./pages/PrivacidadePage"));
const CasaTuaLanding = lazyRetry(() => import("./pages/CasaTuaLanding"));
const CasaTuaCanoasQuiz = lazyRetry(() => import("./pages/CasaTuaCanoasQuiz"));
const CasaTuaCanoasVisita = lazyRetry(() => import("./pages/public/CasaTuaCanoasVisita"));
const LiaTeste = lazyRetry(() => import("./pages/LiaTeste"));
const PlacarDoDia = lazyRetry(() => import("./pages/PlacarDoDia"));
const PreviewRelatorioGeral = lazyRetry(() => import("./pages/PreviewRelatorioGeral"));
const PreviewRelatorioConversao = lazyRetry(() => import("./pages/PreviewRelatorioConversao"));
const HomiHoje = lazyRetry(() => import("./pages/HomiHoje"));
const ConectarAgente = lazyRetry(() => import("./pages/ConectarAgente"));
const PreviewRaioXCorretor = lazyRetry(() => import("./pages/PreviewRaioXCorretor"));
const RaioXCorretorImpressao = lazyRetry(() =>
  import("./pages/RaioXCorretorPage").then((m) => ({ default: m.RaioXCorretorImpressao })));
const PreviewRelatorioVendas = lazyRetry(() => import("./pages/PreviewRelatorioVendas"));
const PreviewRelatorioVisitas = lazyRetry(() => import("./pages/PreviewRelatorioVisitas"));
const PlacarTvPage = lazyRetry(() => import("./pages/PlacarTvPage"));
const OAuthGoogleCallback = lazyRetry(() => import("./pages/OAuthGoogleCallback"));
const DiagnosticoRede = lazyRetry(() => import("./pages/admin/DiagnosticoRede"));
const TelemetriaRede = lazyRetry(() => import("./pages/admin/TelemetriaRede"));
const IngestaoPanel = lazyRetry(() => import("./pages/admin/IngestaoPanel"));
const LiaConexao = lazyRetry(() => import("./pages/admin/LiaConexao"));
const LiaSalaAoVivo = lazyRetry(() => import("./pages/admin/LiaSalaAoVivo"));


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 min default cache
      gcTime: 1000 * 60 * 5,    // 5 min garbage collection
      refetchOnWindowFocus: false,
      refetchIntervalInBackground: false, // stop all polling when tab is inactive
      retry: 1,
    },
  },
});

function PageLoader() {
  if (isSummer()) return <CarregandoSummer />;
  if (isNatal()) return <CarregandoNatal />;
  return (
    <div className="flex items-center justify-center py-24">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

const App = () => (
  <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
    <TooltipProvider><MotionConfig reducedMotion="user">
      <Toaster />
      <Sonner />
      <AuthProvider>
        <DateFilterProvider>
          <BrowserRouter>
            <PageTrackingProvider>
            <Routes>
              {/* Public routes — no auth required */}
              <Route path="/auth" element={<Suspense fallback={<PageLoader />}><Auth /></Suspense>} />
              <Route path="/welcome" element={<Suspense fallback={<PageLoader />}><Welcome /></Suspense>} />
              <Route path="/visita/:token" element={<Suspense fallback={<PageLoader />}><VisitaConfirmacao /></Suspense>} />
              <Route path="/indica/:codigo" element={<Suspense fallback={<PageLoader />}><ReferralPage /></Suspense>} />
              <Route path="/vitrine/:id" element={<Suspense fallback={<PageLoader />}><VitrinePage /></Suspense>} />
              <Route path="/imovel/:codigo" element={<Suspense fallback={<PageLoader />}><ImovelPage /></Suspense>} />
              <Route path="/privacidade" element={<Suspense fallback={<PageLoader />}><PrivacidadePage /></Suspense>} />
              <Route path="/vaga" element={<Suspense fallback={<PageLoader />}><VagaPage /></Suspense>} />
              <Route path="/casatua" element={<Suspense fallback={<PageLoader />}><CasaTuaLanding /></Suspense>} />
              <Route path="/casatuacanoas-quiz" element={<Suspense fallback={<PageLoader />}><CasaTuaCanoasQuiz /></Suspense>} />
              <Route path="/v/casa-tua-canoas" element={<Suspense fallback={<PageLoader />}><CasaTuaCanoasVisita /></Suspense>} />
              <Route path="/lia-teste" element={<Suspense fallback={<PageLoader />}><LiaTeste /></Suspense>} />
              <Route path="/placar-do-dia" element={<Suspense fallback={<PageLoader />}><PlacarDoDia /></Suspense>} />
              <Route path="/preview-relatorio-geral" element={<Suspense fallback={<PageLoader />}><PreviewRelatorioGeral /></Suspense>} />
              <Route path="/preview-relatorio-conversao" element={<Suspense fallback={<PageLoader />}><PreviewRelatorioConversao /></Suspense>} />
              <Route path="/homi-hoje" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={["corretor", "admin"]}><Suspense fallback={<PageLoader />}><HomiHoje /></Suspense></RoleProtectedRoute></ProtectedRoute>} />
              <Route path="/preview-raio-x-corretor" element={<Suspense fallback={<PageLoader />}><PreviewRaioXCorretor /></Suspense>} />
              {/* Versão de impressão: mesma página fora do shell de abas, para o PDF sair só com o relatório. */}
              <Route path="/raio-x-corretor/imprimir" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={["gestor", "admin", "diretor"]}><Suspense fallback={<PageLoader />}><RaioXCorretorImpressao /></Suspense></RoleProtectedRoute></ProtectedRoute>} />
              <Route path="/preview-relatorio-vendas" element={<Suspense fallback={<PageLoader />}><PreviewRelatorioVendas /></Suspense>} />
              <Route path="/preview-relatorio-visitas" element={<Suspense fallback={<PageLoader />}><PreviewRelatorioVisitas /></Suspense>} />
              <Route path="/placar-tv" element={<Suspense fallback={<PageLoader />}><PlacarTvPage /></Suspense>} />
              <Route path="/.lovable/oauth/consent" element={<Suspense fallback={<PageLoader />}><ConectarAgente /></Suspense>} />
              <Route path="/conectar-agente" element={<Suspense fallback={<PageLoader />}><ConectarAgente /></Suspense>} />
              <Route path="/oauth/google/callback" element={<Suspense fallback={<PageLoader />}><OAuthGoogleCallback /></Suspense>} />
              <Route path="/diagnostico-rede" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={["admin"]}><Suspense fallback={<PageLoader />}><DiagnosticoRede /></Suspense></RoleProtectedRoute></ProtectedRoute>} />
              <Route path="/ceo/telemetria-rede" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={["admin"]}><Suspense fallback={<PageLoader />}><TelemetriaRede /></Suspense></RoleProtectedRoute></ProtectedRoute>} />
              <Route path="/admin/ingestao" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={["admin"]}><Suspense fallback={<PageLoader />}><IngestaoPanel /></Suspense></RoleProtectedRoute></ProtectedRoute>} />
              <Route path="/admin/lia" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={["admin"]}><Suspense fallback={<PageLoader />}><LiaConexao /></Suspense></RoleProtectedRoute></ProtectedRoute>} />
              <Route path="/admin/lia/sala" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={["admin"]}><Suspense fallback={<PageLoader />}><LiaSalaAoVivo /></Suspense></RoleProtectedRoute></ProtectedRoute>} />


              {/* Redirects */}
              <Route path="/fechamento-day" element={<Navigate to="/placar-do-dia" replace />} />
              <Route path="/gestao" element={<Navigate to="/gerente/cockpit" replace />} />
              <Route path="/gerente/dashboard" element={<Navigate to="/gerente/cockpit" replace />} />
              <Route path="/backoffice/*" element={<Navigate to="/" replace />} />
              <Route path="/backoffice" element={<Navigate to="/" replace />} />
              <Route path="/conquistas" element={<Navigate to="/corretor" replace />} />
              <Route path="/produtividade" element={<Navigate to="/raio-x" replace />} />
              <Route path="/index" element={<Navigate to="/" replace />} />
              <Route path="/central-usuarios" element={<Navigate to="/meu-time" replace />} />
              <Route path="/pdn" element={<Navigate to="/pipeline-negocios" replace />} />
              <Route path="/index.html" element={<Navigate to="/" replace />} />
              <Route path="/relatorio-semanal" element={<Navigate to="/central-relatorios?secao=visao" replace />} />
              <Route path="/relatorios" element={<Navigate to="/central-relatorios?secao=relatorio-1a1" replace />} />
              <Route path="/relatorios-1-1" element={<Navigate to="/central-relatorios?secao=relatorio-1a1" replace />} />
              {/* Performance foi absorvida pela Central de Relatórios */}
              <Route path="/ranking" element={<Navigate to="/central-relatorios?secao=ranking" replace />} />
              <Route path="/performance" element={<Navigate to="/central-relatorios?secao=funil" replace />} />
              <Route path="/marketing" element={<Navigate to="/dados-anuncios?aba=investimento" replace />} />
              {/* Fase 3 — páginas técnicas foram para Configurações / Central de Relatórios */}
              <Route path="/integracoes" element={<Navigate to="/configuracoes?secao=integracoes" replace />} />
              <Route path="/central-dados" element={<Navigate to="/central-relatorios?secao=forecast" replace />} />
              <Route path="/scripts" element={<Navigate to="/materiais?tab=scripts" replace />} />
              <Route path="/homi/base-conhecimento" element={<Navigate to="/materiais?tab=base" replace />} />
              <Route path="/academia/gerenciar" element={<Navigate to="/academia?tab=gerenciar" replace />} />
              <Route path="/rh/entrevistas" element={<Navigate to="/rh/recrutamento?tab=agenda" replace />} />



              <Route path="/links-site" element={<Navigate to="/imoveis?view=links" replace />} />
              <Route path="/disponibilidade" element={<Navigate to="/roleta" replace />} />
              <Route path="/pipeline-negocios" element={<Navigate to="/pipeline-leads" replace />} />
              <Route path="/negocios" element={<Navigate to="/pipeline-leads" replace />} />

              {/* All authenticated routes — rendered via Chrome-style tab system */}
              {/* Home "/" — redireciona direto para a home do papel (sem flash da dashboard errada) */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Suspense fallback={<PageLoader />}><RoleHomeRedirect /></Suspense>
                </ProtectedRoute>
              } />

              {/* All authenticated routes — rendered via Chrome-style tab system */}
              <Route path="/*" element={
                <ProtectedRoute>
                  <TabProvider>
                    <Suspense fallback={<PageLoader />}><AppLayout /></Suspense>
                  </TabProvider>
                </ProtectedRoute>
              } />

            </Routes>
            </PageTrackingProvider>
          </BrowserRouter>
        </DateFilterProvider>
      </AuthProvider>
    </MotionConfig></TooltipProvider>
  </PersistQueryClientProvider>
);

export default App;
