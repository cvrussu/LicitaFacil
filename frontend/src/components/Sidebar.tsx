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
    <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-white min-h-screen">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-700">
        <h1 className="text-xl font-bold tracking-tight">
          <span className="text-blue-400">Licita</span>Fácil
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">Licitaciones públicas con IA</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.label}
            href={item.disabled ? undefined : item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
              item.active
                ? "bg-blue-600/20 text-blue-300 font-medium"
                : item.disabled
                ? "text-slate-500 cursor-not-allowed"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            )}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
            {item.disabled && (
              <span className="ml-auto text-[10px] bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded">Pronto</span>
            )}
          </a>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-700">
        <p className="text-xs text-slate-500">UranoIA &middot; v1.0</p>
      </div>
    </aside>
  );
}
