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
    <tr className="animate-pulse">
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
        </td>
      ))}
    </tr>
  );
}

export function ResultsTable({ licitaciones, loading, onSelect }: Props) {
  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Urgencia</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Título</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Organismo</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Región</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Presupuesto</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Cierre</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase w-12">Link</th>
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
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-12 text-center">
        <p className="text-gray-500 text-lg">No se encontraron licitaciones con estos filtros.</p>
        <p className="text-gray-400 text-sm mt-1">Intenta ampliar los criterios de búsqueda.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Urgencia</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Título</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Organismo</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Región</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Presupuesto</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Cierre</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase w-12">Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {licitaciones.map((lic) => (
              <tr
                key={lic.id}
                onClick={() => onSelect(lic.id)}
                className="hover:bg-blue-50/50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3">
                  <UrgencySemaphore diasRestantes={lic.dias_restantes} />
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-sm text-gray-900 line-clamp-2">{lic.titulo}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{lic.codigo}</div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">{lic.organismo}</td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{lic.region}</span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700 text-right font-mono hidden md:table-cell">
                  {formatCLP(lic.presupuesto)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 hidden lg:table-cell">{formatDate(lic.fecha_cierre)}</td>
                <td className="px-4 py-3 text-center">
                  <a
                    href={lic.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-blue-500 hover:text-blue-700 transition-colors"
                    title="Ver en Mercado Público"
                  >
                    <ExternalLink className="w-4 h-4 inline" />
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
