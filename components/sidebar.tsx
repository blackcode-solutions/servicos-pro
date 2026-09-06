// components/Sidebar.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import clsx from "clsx";
import {
  LayoutDashboard,
  Users,
  Wrench,
  ClipboardList,
  CheckSquare,
  LayoutGrid,
  Star,
  ShieldAlert,
  XCircle,
  Wallet,
  CreditCard,
  Tag,
  BarChart3,
  Bell,
  ScrollText,
  Settings,
  LogOut,
  Mail,
  Menu,
  X,
} from "lucide-react";
import Image from "next/image";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const sections: NavSection[] = [
  {
    title: "Geral",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Usuários", href: "/usuarios", icon: Users },
      { label: "Prestadores", href: "/prestadores", icon: Wrench },
      { label: "Solicitações", href: "/solicitacoes", icon: ClipboardList },
      { label: "Serviços", href: "/servicos", icon: CheckSquare },
      { label: "Categorias", href: "/categorias", icon: LayoutGrid },
      { label: "Avaliações", href: "/avaliacoes", icon: Star },
      { label: "Denúncias", href: "/denuncias", icon: ShieldAlert },
      { label: "Cancelamentos", href: "/cancelamentos", icon: XCircle },
    ],
  },
  {
    title: "Financeiro",
    items: [
      { label: "Financeiro", href: "/financeiro", icon: Wallet },
      { label: "Planos e comissões", href: "/planos", icon: Tag },
      { label: "Pagamentos", href: "/pagamentos", icon: CreditCard },
    ],
  },
  {
    title: "Sistema",
    items: [
      { label: "Relatórios", href: "/relatorios", icon: BarChart3 },
      { label: "Notificações", href: "/notificacoes", icon: Bell, badge: 2 },
      { label: "Logs de atividades", href: "/logs", icon: ScrollText },
      { label: "Configurações", href: "/configuracoes", icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    async function getUser() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);

        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();
          setProfile(profile);
        }
      } catch (error) {
        console.error('Erro ao buscar usuário:', error);
      } finally {
        setLoading(false);
      }
    }

    getUser();
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'S';
  };

  const getUserName = () => {
    if (profile?.full_name) return profile.full_name;
    if (user?.email) return user.email.split('@')[0];
    return 'Admin';
  };

  const getUserEmail = () => {
    return user?.email || 'admin@servja.com';
  };

  const MenuContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-white/5">
        <div className="leading-tight">
          <p className="font-bold text-[17px] tracking-tight text-white">
            SERVJA
          </p>
          <p className="text-[10px] text-white/30 uppercase tracking-widest">
            Administrador
          </p>
        </div>
      </div>

      {/* Navegação */}
      <nav className="flex-1 px-3 py-6 overflow-y-auto space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-white/20">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href || pathname?.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200",
                      active
                        ? "bg-[#FBBF24] text-[#0C2340] font-medium shadow-lg shadow-[#FBBF24]/20"
                        : "text-white/50 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <Icon size={18} strokeWidth={active ? 2.5 : 2} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge ? (
                      <span className="text-[10px] font-semibold bg-red-500 text-white rounded-full h-5 min-w-[20px] px-1.5 flex items-center justify-center">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Usuário */}
      <div className="px-4 py-4 border-t border-white/5">
        <div className="flex items-center gap-3 mb-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors">
          <div className="h-9 w-9 rounded-full bg-[#FBBF24] flex items-center justify-center text-sm font-bold text-[#0C2340]">
            {getInitials()}
          </div>
          <div className="leading-tight flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-white">{getUserName()}</p>
            <p className="text-[11px] text-white/30 truncate flex items-center gap-1">
              <Mail size={11} />
              {getUserEmail()}
            </p>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/30 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <LogOut size={18} />
          <span>Sair</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#0C2340] text-white h-screen sticky top-0 overflow-y-auto border-r border-white/5">
        <MenuContent />
      </aside>

      {/* Mobile Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-xl bg-[#0C2340] text-white hover:bg-[#1a3a5c] transition-all duration-200 shadow-xl border border-white/10"
        aria-label="Menu"
      >
        {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div
        className={clsx(
          "fixed top-0 left-0 h-full w-72 bg-[#0C2340] text-white z-50 transition-transform duration-300 ease-in-out lg:hidden flex flex-col shadow-2xl border-r border-white/5",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <MenuContent />
      </div>
    </>
  );
}