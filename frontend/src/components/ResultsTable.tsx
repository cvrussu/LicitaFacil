"use client";

import type { Licitacion } from "@/lib/types";
import { formatCLP, formatDate } from "@/lib/utils";
import { ExternalLink } from "lucide-react";
import { UrgencySemaphore } from "./UrgencySemaphore";

interface Props {
  licitaciones: Licitacion[];
  loading: boolean;
  onSelect: (id: string) => void;
}

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-4 py-3.5">
          <div className="skeleton-shimmer h-4 rounded-md w-3/4" />
        </td>
      ))}
    </tr>
  );
}

export function ResultsTable({ licitaciones, loading, onSelect }: Props) {
  const theadClass = "px-4 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider";

  if (loading) {
    return (
      <div className="card-static overflow-hidden">
        <table className="w-full">
          <thead>
            <tr style={{ background: "var(--surface-2)", borderBottom: "1px solid var(--border-subtle)" }}>
              <th className={theadClass}>Urgencia</th>
              <th className={theadClass}>Título</th>
              <th className={`${theadClass} hidden md:table-cell`}>Organismo</th>
              <th className={`${theadClass} hidden lg:table-cell`}>Región</th>
              <th className={`${theadClass} text-right hidden md:table-cell`}>Presupuesto</th>
              <th className={`${theadClass} hidden lg:table-cell`}>Cierre</th>
              <th className={`${theadClass} text-center w-12`}>Link</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (licitaciones.length === 0) {
    return (
      <div className="card-static p-14 text-center">
        <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
          <ExternalLink className="w-5 h-5 text-blue-400" />
        </div>
        <p className="text-gray-600 text-base font-medium">No se encontraron licitaciones</p>
        <p className="text-gray-400 text-sm mt-1">Intenta ampliar los criterios de búsqueda.</p>
      </div>
    );
  }

  return (
    <div className="card-static overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ background: "var(--surface-2)", borderBottom: "1px solid var(--border-subtle)" }}>
              <th className={theadClass}>Urgencia</th>
              <th className={theadClass}>Título</th>
              <th className={`${theadClass} hidden md:table-cell`}>Organismo</th>
              <th className={`${theadClass} hidden lg:table-cell`}>Región</th>
              <th className={`${theadClass} text-right hidden md:table-cell`}>Presupuesto</th>
              <th className={`${theadClass} hidden lg:table-cell`}>Cierre</th>
              <th className={`${theadClass} text-center w-12`}>Link</th>
            </tr>
          </thead>
          <tbody style={{ borderTop: "1px solid var(--border-card)" }}>
            {licitaciones.map((lic) => (
              <tr
                key={lic.id}
                onClick={() => onSelect(lic.id)}
                className="table-row-hover cursor-pointer"
                style={{ borderBottom: "1px solid var(--border-card)" }}
              >
                <td className="px-4 py-3.5">
                  <UrgencySemaphore diasRestantes={lic.dias_restantes} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="font-medium text-sm text-gray-900 line-clamp-2 leading-snug">{lic.titulo}</div>
                  <div className="text-xs text-gray-400 mt-0.5 font-mono">{lic.codigo}</div>
                </td>
                <td className="px-4 py-3.5 text-sm text-gray-600 hidden md:table-cell">{lic.organismo}</td>
                <td className="px-4 py-3.5 hidden lg:table-cell">
                  <span className="badge badge-region">{lic.region}</span>
                </td>
                <td className="px-4 py-3.5 text-sm text-gray-700 text-right font-mono hidden md:table-cell">
                  {formatCLP(lic.presupuesto)}
                </td>
                <td className="px-4 py-3.5 text-sm text-gray-500 hidden lg:table-cell">{formatDate(lic.fecha_cierre)}</td>
                <td className="px-4 py-3.5 text-center">
                  <a
                    href={lic.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Ver en Mercado Público"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
