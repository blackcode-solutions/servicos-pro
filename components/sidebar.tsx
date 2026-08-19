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
  Wallet,
  CreditCard,
  Tag,
  BarChart3,
  Bell,
  ScrollText,
  Settings,
  Sparkles,
  LogOut,
  Mail,
  Menu,
  X,
} from "lucide-react";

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

  // Fecha o menu ao mudar de rota
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // Pega a primeira letra do nome para o avatar
  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'A';
  };

  // Pega o nome do usuário
  const getUserName = () => {
    if (profile?.full_name) return profile.full_name;
    if (user?.email) return user.email.split('@')[0];
    return 'Admin';
  };

  // Pega o email do usuário
  const getUserEmail = () => {
    return user?.email || 'admin@servicospro.com';
  };

  // Conteúdo do menu (reutilizável)
  const MenuContent = () => (
    <>
      <div className="flex items-center gap-2 px-5 py-6 border-b border-white/10 lg:border-b-0">
        <div className="h-9 w-9 rounded-xl bg-accent flex items-center justify-center shrink-0">
          <Sparkles size={18} className="text-white" />
        </div>
        <div className="leading-tight">
          <p className="font-bold text-[15px] tracking-tight">
            Serviços <span className="text-accent-light/90">Pro</span>
          </p>
          <p className="text-[11px] text-white/40">Painel do Administrador</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-white/35">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active =
                  pathname === item.href || pathname?.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                      active
                        ? "bg-accent text-white font-medium"
                        : "text-white/65 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <Icon size={17} strokeWidth={2} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge ? (
                      <span className="text-[10px] font-semibold bg-red-500 text-white rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center">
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

      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-9 w-9 rounded-full bg-accent flex items-center justify-center text-sm font-semibold text-white">
            {getInitials()}
          </div>
          <div className="leading-tight flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{getUserName()}</p>
            <p className="text-[11px] text-white/40 truncate flex items-center gap-1">
              <Mail size={11} />
              {getUserEmail()}
            </p>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
        >
          <LogOut size={17} />
          <span>Sair</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-navy-900 text-white h-screen sticky top-0 overflow-y-auto">
        <MenuContent />
      </aside>

      {/* Botão Hamburguer Mobile */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 rounded-xl bg-navy-900 text-white hover:bg-navy-800 transition-all duration-200 shadow-lg shadow-black/20 border border-white/10"
        aria-label="Menu"
      >
        {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Overlay Mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Mobile */}
      <div
        className={clsx(
          "fixed top-0 left-0 h-full w-72 bg-navy-900 text-white z-50 transition-transform duration-300 ease-in-out lg:hidden flex flex-col shadow-2xl shadow-black/30",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <MenuContent />
      </div>
    </>
  );
}