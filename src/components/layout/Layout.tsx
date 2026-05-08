import React from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Bike, 
  Package, 
  Users, 
  Wrench, 
  ShoppingCart, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

const NavItem = ({ to, icon: Icon, label, active }: { to: string; icon: any; label: string; active: boolean; key?: string }) => (
  <Link
    to={to}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
      active 
        ? "bg-white/10 text-white border border-white/10 shadow-[0_0_20px_-5px_rgba(255,255,255,0.1)]" 
        : "text-slate-400 hover:text-white hover:bg-white/5"
    )}
  >
    <Icon className={cn("w-5 h-5 transition-transform duration-200 group-hover:scale-110", active ? "text-orange-500" : "text-slate-500")} />
    <span className="font-medium tracking-wide">{label}</span>
    {active && (
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1/2 bg-orange-500 rounded-full" />
    )}
  </Link>
);

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { signOut, appUser } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/bikes', icon: Bike, label: 'Bikes' },
    { to: '/inventory', icon: Package, label: 'Inventory' },
    { to: '/clients', icon: Users, label: 'Customers' },
    { to: '/services', icon: Wrench, label: 'Service Lab' },
    { to: '/orders', icon: ShoppingCart, label: 'Orders' },
  ];

  return (
    <div className="flex h-screen bg-zinc-950 font-sans text-slate-100 overflow-hidden relative">
      {/* Background Motifs */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-orange-600/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-blue-600/5 rounded-full blur-[120px]" />
      </div>

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white/5 backdrop-blur-2xl border-r border-white/10 z-10">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20 rotate-3">
              <Bike className="text-black w-6 h-6" />
            </div>
            <h1 className="text-xl font-black tracking-tighter italic">VICK<span className="text-orange-500">BIKE</span></h1>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavItem 
                key={item.to} 
                {...item} 
                active={location.pathname === item.to} 
              />
            ))}
          </nav>
        </div>
        <div className="mt-auto p-6 border-t border-white/5">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5 mb-6">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-3">Staff Operator</p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-orange-400 to-rose-400 flex items-center justify-center font-bold text-white shadow-sm">
                {appUser?.name?.[0] || 'U'}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold text-slate-200 truncate">{appUser?.name || 'User'}</span>
                <span className="text-[10px] text-slate-500 capitalize">{appUser?.role || 'Staff'}</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-3 w-full px-4 py-2 text-slate-500 hover:text-white transition-colors group"
          >
            <LogOut className="w-5 h-5 group-hover:text-orange-500 transition-colors" />
            <span className="font-medium text-sm">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Mobile */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-64 bg-zinc-950/90 backdrop-blur-2xl z-50 border-r border-white/10 transform transition-transform duration-300 lg:hidden",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-8">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <Bike className="text-orange-500 w-6 h-6" />
              <h1 className="text-xl font-black italic">VICK<span className="text-orange-500">BIKE</span></h1>
            </div>
            <button onClick={() => setIsMobileMenuOpen(false)}>
              <X className="w-6 h-6 text-slate-500" />
            </button>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavItem 
                key={item.to} 
                {...item} 
                active={location.pathname === item.to} 
              />
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden z-10">
        {/* Top bar - Mobile */}
        <header className="lg:hidden flex items-center justify-between px-6 py-4 bg-white/5 backdrop-blur-lg border-b border-white/10">
          <div className="flex items-center gap-3">
            <Bike className="text-orange-500 w-6 h-6" />
            <h1 className="text-lg font-black italic">VICK<span className="text-orange-500">BIKE</span></h1>
          </div>
          <button onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="w-6 h-6 text-slate-500" />
          </button>
        </header>

        {/* Scrollable Viewport */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
};
