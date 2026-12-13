import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import AppSettingsProvider from "./components/AppSettingsProvider";
import AccessibilityWidget from "./components/accessibility/AccessibilityWidget";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import SuperAdminRoute from "./components/auth/SuperAdminRoute";
import AdminRoute from "./components/auth/AdminRoute";
import PrefeituraAdminRoute from "./components/auth/PrefeituraAdminRoute";
import MainLayout from "./components/layout/MainLayout";
import PrefeituraLayout from "./components/layout/PrefeituraLayout";
import Dashboard from "./pages/Dashboard";
import DashboardPix from "./pages/DashboardPix";
import EmendasList from "./pages/EmendasList";
import EmendaDetail from "./pages/EmendaDetail";
import NovaEmenda from "./pages/NovaEmenda";
import Auth from "./pages/Auth";
import LandingPage from "./pages/LandingPage";
import TransparenciaPublica from "./pages/TransparenciaPublica";
import TransparenciaEmendaDetail from "./pages/TransparenciaEmendaDetail";
import TransparenciaRelatorios from "./pages/TransparenciaRelatorios";
import TransparenciaPix from "./pages/TransparenciaPix";
import TransparenciaDadosAbertos from "./pages/TransparenciaDadosAbertos";
import NotFound from "./pages/NotFound";
import Relatorios from "./pages/Relatorios";
import RelatorioContasBancarias from "./pages/RelatorioContasBancarias";
import Configuracoes from "./pages/Configuracoes";
import AuditLogs from "./pages/AuditLogs";
import AdminPrefeituras from "./pages/admin/AdminPrefeituras";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import AdminFaturamento from "./pages/admin/AdminFaturamento";
import PrefeituraFaturas from "./pages/prefeitura/PrefeituraFaturas";
import PrefeituraPortal from "./pages/prefeitura/PrefeituraPortal";
import PrefeituraAuth from "./pages/prefeitura/PrefeituraAuth";
import PrefeturaDashboard from "./pages/prefeitura/PrefeturaDashboard";
import PrefeituraPixPublica from "./pages/prefeitura/PrefeituraPixPublica";
import PrefeituraRelatoriosPublicos from "./pages/prefeitura/PrefeituraRelatoriosPublicos";
import PrefeituraEmendaDetail from "./pages/prefeitura/PrefeituraEmendaDetail";
import PrefeturaDadosAbertos from "./pages/prefeitura/PrefeturaDadosAbertos";
import PrefeituraConvenios from "./pages/prefeitura/PrefeituraConvenios";
import PrefeituraProgramas from "./pages/prefeitura/PrefeituraProgramas";
import PrefeituraObras from "./pages/prefeitura/PrefeituraObras";
import PrefeituraObraDetail from "./pages/prefeitura/PrefeituraObraDetail";
import PrefeituraObrasAdmin from "./pages/prefeitura/PrefeituraObrasAdmin";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <AppSettingsProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Landing page */}
            <Route path="/" element={<LandingPage />} />
            
            {/* Rotas públicas de transparência */}
            <Route path="/transparencia" element={<TransparenciaPublica />} />
            <Route path="/transparencia/pix" element={<TransparenciaPix />} />
            <Route path="/transparencia/relatorios" element={<TransparenciaRelatorios />} />
            <Route path="/transparencia/dados-abertos" element={<TransparenciaDadosAbertos />} />
            <Route path="/transparencia/:id" element={<TransparenciaEmendaDetail />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* Rotas de prefeitura (white-label) */}
            <Route path="/p/:slug" element={<PrefeituraPortal />} />
            <Route path="/p/:slug/pix" element={<PrefeituraPixPublica />} />
            <Route path="/p/:slug/relatorios" element={<PrefeituraRelatoriosPublicos />} />
            <Route path="/p/:slug/dados-abertos" element={<PrefeturaDadosAbertos />} />
            <Route path="/p/:slug/convenios" element={<PrefeituraConvenios />} />
            <Route path="/p/:slug/programas" element={<PrefeituraProgramas />} />
            <Route path="/p/:slug/obras" element={<PrefeituraObras />} />
            <Route path="/p/:slug/obras/:id" element={<PrefeituraObraDetail />} />
            <Route
              path="/p/:slug/admin/obras"
              element={
                <ProtectedRoute>
                  <PrefeituraLayout>
                    <PrefeituraObrasAdmin />
                  </PrefeituraLayout>
                </ProtectedRoute>
              }
            />
            <Route path="/p/:slug/emenda/:id" element={<PrefeituraEmendaDetail />} />
            <Route path="/p/:slug/auth" element={<PrefeituraAuth />} />
            <Route
              path="/p/:slug/dashboard"
              element={
                <ProtectedRoute>
                  <PrefeituraLayout>
                    <PrefeturaDashboard />
                  </PrefeituraLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/p/:slug/emendas"
              element={
                <ProtectedRoute>
                  <PrefeituraLayout>
                    <EmendasList />
                  </PrefeituraLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/p/:slug/usuarios"
              element={
                <PrefeituraAdminRoute>
                  <PrefeituraLayout>
                    <AdminUsuarios />
                  </PrefeituraLayout>
                </PrefeituraAdminRoute>
              }
            />
            <Route
              path="/p/:slug/faturas"
              element={
                <ProtectedRoute>
                  <PrefeituraLayout>
                    <PrefeituraFaturas />
                  </PrefeituraLayout>
                </ProtectedRoute>
              }
            />
            
            {/* Rotas protegidas - Super Admin */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Dashboard />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard-pix"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <DashboardPix />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/prefeituras"
              element={
                <SuperAdminRoute>
                  <MainLayout>
                    <AdminPrefeituras />
                  </MainLayout>
                </SuperAdminRoute>
              }
            />
            <Route
              path="/admin/faturamento"
              element={
                <SuperAdminRoute>
                  <MainLayout>
                    <AdminFaturamento />
                  </MainLayout>
                </SuperAdminRoute>
              }
            />
            <Route
              path="/admin/usuarios"
              element={
                <AdminRoute>
                  <MainLayout>
                    <AdminUsuarios />
                  </MainLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/relatorios"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Relatorios />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/relatorios/contas-bancarias"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <RelatorioContasBancarias />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/faturas"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <PrefeituraFaturas />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/emendas"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <EmendasList />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/emendas/nova"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <NovaEmenda />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/emendas/:id"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <EmendaDetail />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/configuracoes"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Configuracoes />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/auditoria"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <AuditLogs />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <AccessibilityWidget />
        </BrowserRouter>
        </TooltipProvider>
      </AppSettingsProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
