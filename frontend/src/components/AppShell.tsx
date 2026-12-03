'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  PlusCircle,
  History,
  BarChart3,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Wrench,
  Search,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { RolUsuario } from '@/services/api';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: RolUsuario[];
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Panel principal', icon: LayoutDashboard, roles: ['ADMIN', 'RECEPCIONISTA'] },
  { href: '/clientes', label: 'Clientes y vehículos', icon: Users, roles: ['ADMIN', 'RECEPCIONISTA'] },
  { href: '/ordenes/nueva', label: 'Nuevo ingreso', icon: PlusCircle, roles: ['ADMIN', 'RECEPCIONISTA'] },
  { href: '/ordenes', label: 'Órdenes de servicio', icon: ClipboardList, roles: ['ADMIN', 'RECEPCIONISTA', 'MECANICO'] },
  { href: '/historial', label: 'Historial de vehículo', icon: History, roles: ['ADMIN', 'RECEPCIONISTA', 'MECANICO'] },
  { href: '/reportes', label: 'Reportes', icon: BarChart3, roles: ['ADMIN'] },
  { href: '/usuarios', label: 'Usuarios', icon: ShieldCheck, roles: ['ADMIN'] },
];

const ROL_LABEL: Record<RolUsuario, string> = {
  ADMIN: 'Administrador',
  RECEPCIONISTA: 'Recepcionista',
  MECANICO: 'Mecánico',
};

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export function AppShell({
  title,
  subtitle,
  breadcrumb,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  breadcrumb?: Array<{ label: string; href?: string }>;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [quickPlate, setQuickPlate] = useState('');

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-navy text-white flex items-center justify-center animate-pulse">
            <Wrench className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-muted">Cargando TallerControl...</p>
        </div>
      </div>
    );
  }

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.rol));

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = quickPlate.trim();
    if (!q) return;
    router.push(`/historial?q=${encodeURIComponent(q)}`);
    setQuickPlate('');
  }

  const sidebarContent = (
    <>
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Link href={user.rol === 'MECANICO' ? '/ordenes' : '/dashboard'} className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-white/25 to-white/10 border border-white/15 flex items-center justify-center shadow-sm">
            <Wrench className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="font-bold text-base tracking-tight leading-none">TallerControl</p>
            <p className="text-[10px] text-blue-200/90 tracking-widest uppercase mt-1">
              Gestión de taller
            </p>
          </div>
        </Link>
        <button
          onClick={() => setOpen(false)}
          className="lg:hidden p-1 text-blue-200 hover:text-white"
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-blue-200/60">
          Operación
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== '/ordenes' && pathname.startsWith(item.href + '/'));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-white text-navy shadow-sm font-semibold'
                  : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-105 ${
                  active ? 'text-navy' : 'text-blue-200/80'
                }`}
              />
              <span className="truncate">
                {user.rol === 'MECANICO' && item.href === '/ordenes' ? 'Mis órdenes' : item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 bg-navy-dark/40">
        <div className="flex items-center gap-3 mb-3 px-1">
          <div className="h-9 w-9 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {getInitials(user.nombre)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user.nombre}</p>
            <span className="inline-block text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-white/10 text-blue-100">
              {ROL_LABEL[user.rol]}
            </span>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Cerrar sesión
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Sidebar escritorio */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 bg-gradient-to-b from-navy to-[#16294B] text-white shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Drawer móvil / tableta */}
      {open && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setOpen(false)}
          />
          <aside className="relative w-64 bg-navy text-white flex flex-col z-10 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-borderSoft/80 px-4 sm:px-8 py-3.5">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-borderSoft text-navy hover:bg-surface"
                aria-label="Abrir menú"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                {breadcrumb && breadcrumb.length > 0 && (
                  <div className="flex items-center gap-1 text-[11px] font-medium text-muted mb-0.5">
                    {breadcrumb.map((b, i) => (
                      <React.Fragment key={b.label}>
                        {i > 0 && <ChevronRight className="h-3 w-3" />}
                        {b.href ? (
                          <Link href={b.href} className="hover:text-navy transition-colors">
                            {b.label}
                          </Link>
                        ) : (
                          <span className="text-navy font-semibold">{b.label}</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
                <h1 className="text-lg sm:text-2xl font-bold text-navy tracking-tight truncate">
                  {title}
                </h1>
                {subtitle && <p className="text-xs sm:text-sm text-muted truncate">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <form onSubmit={handleQuickSearch} className="hidden md:flex items-center relative">
                <Search className="h-3.5 w-3.5 text-muted absolute left-3 pointer-events-none" />
                <input
                  value={quickPlate}
                  onChange={(e) => setQuickPlate(e.target.value)}
                  placeholder="Buscar placa o VIN..."
                  className="w-48 xl:w-56 pl-8 pr-3 py-1.5 text-xs bg-surface border border-borderSoft rounded-xl focus:outline-none focus:ring-2 focus:ring-navy/30 focus:bg-white transition-all uppercase placeholder:normal-case"
                />
              </form>
              {actions && <div className="flex items-center gap-2">{actions}</div>}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
