"use client";

import { cn } from "@/lib/utils";
import { BarChart3, FileSearch, Settings, Sparkles } from "lucide-react";

const NAV_ITEMS = [
  { icon: FileSearch, label: "Dashboard", href: "/", active: true },
  { icon: Sparkles, label: "IA Resumen", href: "#", disabled: true },
  { icon: BarChart3, label: "Estadísticas", href: "#", disabled: true },
  { icon: Settings, label: "Perfil", href: "#", disabled: true },
];

export function Sidebar() {
  return (
    <aside className="sidebar-enhanced hidden lg:flex flex-col w-64 text-white min-h-screen">
      {/* Logo */}
      <div className="sidebar-logo-area px-6 py-5">
        <h1 className="text-xl font-bold tracking-tight">
          <span className="text-blue-400">Licita</span>
          <span className="text-white">Fácil</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Licitaciones públicas con IA</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.label}
            href={item.disabled ? undefined : item.href}
            className={cn(
              "sidebar-nav-item flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm",
              item.active
                ? "active text-blue-300 font-medium"
                : item.disabled
                ? "disabled text-slate-500 cursor-not-allowed"
                : "text-slate-300 hover:text-white"
            )}
          >
            <item.icon className={cn("w-4 h-4 shrink-0", item.active ? "text-blue-400" : "")} />
            {item.label}
            {item.disabled && (
              <span className="ml-auto text-[10px] bg-slate-800 text-slate-500 border border-slate-700 px-1.5 py-0.5 rounded-md">Pronto</span>
            )}
          </a>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <p className="text-xs text-slate-500">UranoIA &middot; v1.0</p>
      </div>
    </aside>
  );
}
