"use client";

import { CATEGORIAS, ESTADOS, REGIONES } from "@/lib/constants";
import type { SearchFilters as Filters } from "@/lib/types";
import { Search, X } from "lucide-react";

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
}

const EMPTY: Filters = {
  keyword: "",
  presupuesto_min: null,
  presupuesto_max: null,
  region: "",
  categoria: "",
  estado: "",
  fecha_desde: "",
  fecha_hasta: "",
};

export function SearchFiltersBar({ filters, onChange }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(EMPTY);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      {/* Keyword search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por palabra clave, organismo o título..."
          value={filters.keyword}
          onChange={(e) => set({ keyword: e.target.value })}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Filter grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <select
          value={filters.region}
          onChange={(e) => set({ region: e.target.value })}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todas las regiones</option>
          {REGIONES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>

        <select
          value={filters.categoria}
          onChange={(e) => set({ categoria: e.target.value })}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todas las categorías</option>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={filters.estado}
          onChange={(e) => set({ estado: e.target.value })}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Presupuesto mín ($)"
          value={filters.presupuesto_min ?? ""}
          onChange={(e) => set({ presupuesto_min: e.target.value ? Number(e.target.value) : null })}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="number"
          placeholder="Presupuesto máx ($)"
          value={filters.presupuesto_max ?? ""}
          onChange={(e) => set({ presupuesto_max: e.target.value ? Number(e.target.value) : null })}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {hasFilters && (
          <button
            onClick={() => onChange(EMPTY)}
            className="flex items-center justify-center gap-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-500 hover:text-red-500 hover:border-red-300 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Limpiar
          </button>
        )}
      </div>
    </div>
  );
}
