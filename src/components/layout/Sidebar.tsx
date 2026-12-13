import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  ClipboardList,
  BarChart3,
  Settings,
  HelpCircle,
  X,
  LogOut,
  FileBarChart,
  Building2,
  Users,
  History,
  Zap,
  Receipt,
  Landmark,
  HardHat,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRoles } from '@/hooks/useUserRoles';
import { usePrefeitura } from '@/hooks/usePrefeituras';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Zap, label: 'Dashboard PIX', path: '/dashboard-pix' },
  { icon: FileText, label: 'Emendas', path: '/emendas' },
  { icon: PlusCircle, label: 'Nova Emenda', path: '/emendas/nova' },
  { icon: FileBarChart, label: 'Relatórios', path: '/relatorios' },
  { icon: Landmark, label: 'Contas Bancárias', path: '/relatorios/contas-bancarias' },
  { icon: History, label: 'Auditoria', path: '/auditoria' },
];

const bottomMenuItems = [
  { icon: Settings, label: 'Configurações', path: '/configuracoes' },
  { icon: HelpCircle, label: 'Ajuda', path: '/ajuda' },
];

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const location = useLocation();
  const { signOut, profile } = useAuth();
  const { data: roles } = useUserRoles();
  
  const isSuperAdmin = roles?.some(r => r.role === 'super_admin') ?? false;
  const isPrefeituraAdmin = roles?.some(r => r.role === 'prefeitura_admin') ?? false;
  const canManageUsers = isSuperAdmin || isPrefeituraAdmin;
  const prefeituraId = roles?.find(r => r.prefeitura_id)?.prefeitura_id ?? '';
  const { data: prefeitura } = usePrefeitura(prefeituraId);
  const navigationItems = prefeitura?.slug
    ? [...menuItems, { icon: HardHat, label: 'Obras', path: `/p/${prefeitura.slug}/admin/obras` }]
    : menuItems;

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 flex h-full w-64 flex-col bg-sidebar border-r border-sidebar-border transition-transform duration-300 lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Mobile close button */}
        <div className="flex h-16 items-center justify-between px-4 lg:hidden">
          <span className="text-lg font-semibold text-sidebar-foreground">Menu</span>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Logo area for desktop */}
        <div className="hidden lg:flex h-16 items-center px-6 border-b border-sidebar-border">
          <span className="text-sm font-medium text-sidebar-foreground/70">
            ADPF 854 • MPC-MG
          </span>
        </div>

        {/* User info */}
        {profile && (
          <div className="border-b border-sidebar-border px-4 py-3">
            <p className="font-medium text-sidebar-foreground truncate">
              {profile.nome_completo}
            </p>
            {profile.cargo && (
              <p className="text-xs text-sidebar-foreground/70 truncate">
                {profile.cargo}
              </p>
            )}
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-1">
            {navigationItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          
          {/* Admin section */}
          {(isSuperAdmin || canManageUsers) && (
            <div className="mt-6">
              <p className="mb-2 px-3 text-xs font-semibold uppercase text-sidebar-foreground/50">
                {isSuperAdmin ? 'Super Administração' : 'Administração'}
              </p>
              <ul className="space-y-1">
                {isSuperAdmin && (
                  <li>
                    <Link
                      to="/admin/prefeituras"
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        location.pathname === '/admin/prefeituras'
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                      )}
                    >
                      <Building2 className="h-5 w-5" />
                      Prefeituras
                    </Link>
                  </li>
                )}
                {(isSuperAdmin || isPrefeituraAdmin) && (
                  <li>
                    <Link
                      to={isSuperAdmin ? '/admin/faturamento' : '/faturas'}
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        (location.pathname === '/admin/faturamento' || location.pathname === '/faturas')
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                      )}
                    >
                      <Receipt className="h-5 w-5" />
                      Faturamento
                    </Link>
                  </li>
                )}
                {canManageUsers && (
                  <li>
                    <Link
                      to="/admin/usuarios"
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        location.pathname === '/admin/usuarios'
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                      )}
                    >
                      <Users className="h-5 w-5" />
                      Usuários
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          )}
        </nav>

        {/* Bottom navigation */}
        <div className="border-t border-sidebar-border p-4">
          <ul className="space-y-1">
            {bottomMenuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                Sair
              </button>
            </li>
          </ul>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
