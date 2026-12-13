import { ReactNode } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import PageTransition from '@/components/ui/page-transition';
import {
  Building2,
  LayoutDashboard,
  FileText,
  LogOut,
  Menu,
  Users,
  Receipt,
  HardHat,
  Zap,
  PlusCircle,
  FileBarChart,
  Landmark,
  History,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { usePrefeituraBySlug } from '@/hooks/usePrefeituras';
import { useAuth } from '@/contexts/AuthContext';
import { useIsPrefeituraAdmin } from '@/hooks/useUserRoles';
import { usePrefeituraBlockStatus } from '@/hooks/useFaturas';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import BlockBanner from '@/components/billing/BlockBanner';

interface PrefeituraLayoutProps {
  children: ReactNode;
}

const PrefeituraLayout = ({ children }: PrefeituraLayoutProps) => {
  const { slug } = useParams<{ slug: string }>();
  const { data: prefeitura } = usePrefeituraBySlug(slug ?? '');
  const { signOut, profile } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isPrefeituraAdmin } = useIsPrefeituraAdmin(prefeitura?.id);

  const { data: blockStatus } = usePrefeituraBlockStatus(prefeitura?.id);

  const navigation = [
    {
      name: 'Dashboard',
      href: `/p/${slug}/dashboard`,
      icon: LayoutDashboard,
    },
    {
      name: 'Dashboard PIX',
      href: '/dashboard-pix',
      icon: Zap,
    },
    {
      name: 'Emendas',
      href: `/p/${slug}/emendas`,
      icon: FileText,
    },
    {
      name: 'Nova Emenda',
      href: '/emendas/nova',
      icon: PlusCircle,
    },
    {
      name: 'Relatórios',
      href: '/relatorios',
      icon: FileBarChart,
    },
    {
      name: 'Contas Bancárias',
      href: '/relatorios/contas-bancarias',
      icon: Landmark,
    },
    {
      name: 'Auditoria',
      href: '/auditoria',
      icon: History,
    },
    {
      name: 'Obras',
      href: `/p/${slug}/admin/obras`,
      icon: HardHat,
    },
    {
      name: 'Faturamento',
      href: `/p/${slug}/faturas`,
      icon: Receipt,
    },
    {
      name: 'Configurações',
      href: '/configuracoes',
      icon: Settings,
    },
    {
      name: 'Ajuda',
      href: '/ajuda',
      icon: HelpCircle,
    },
  ];

  const adminNavigation = isPrefeituraAdmin ? [
    {
      name: 'Usuários',
      href: `/p/${slug}/usuarios`,
      icon: Users,
    },
  ] : [];

  const isActive = (href: string) => location.pathname === href;

  const handleSignOut = async () => {
    await signOut();
  };

  const NavContent = () => (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-border p-4">
        {prefeitura?.logo_url ? (
          <img
            src={prefeitura.logo_url}
            alt={prefeitura.nome}
            className="h-10 w-10 rounded-lg object-contain"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-foreground">
            {prefeitura?.nome ?? 'Carregando...'}
          </p>
          <p className="text-xs text-muted-foreground">Área Restrita</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {navigation.map((item) => (
          <Link
            key={item.name}
            to={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive(item.href)
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.name}
          </Link>
        ))}

        {adminNavigation.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 px-3 text-xs font-semibold uppercase text-muted-foreground/50">
              Administração
            </p>
            {adminNavigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive(item.href)
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {/* User section */}
      <div className="border-t border-border p-4">
        <div className="mb-3">
          <p className="text-sm font-medium">{profile?.nome_completo ?? 'Usuário'}</p>
          <p className="text-xs text-muted-foreground">{profile?.cargo ?? 'Gestor'}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <Link to={`/p/${slug}`}>Portal Público</Link>
          </Button>
          <Button variant="ghost" size="icon" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-shrink-0 border-r border-border bg-card md:sticky md:top-0 md:block md:h-screen">
        <NavContent />
      </aside>

      {/* Mobile header */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3 md:hidden">
          <div className="flex items-center gap-3">
            {prefeitura?.logo_url ? (
              <img
                src={prefeitura.logo_url}
                alt={prefeitura.nome}
                className="h-8 w-8 rounded-lg object-contain"
              />
            ) : (
              <Building2 className="h-5 w-5 text-primary" />
            )}
            <span className="font-semibold">{prefeitura?.nome}</span>
          </div>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <NavContent />
            </SheetContent>
          </Sheet>
        </header>

        {/* Main content */}
        <main className="flex-1 p-4 lg:p-8">
          {blockStatus?.blocked && <BlockBanner reason={blockStatus.reason!} />}
          <PageTransition>
            {children}
          </PageTransition>
        </main>
      </div>
    </div>
  );
};

export default PrefeituraLayout;
