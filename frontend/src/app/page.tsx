"use client";

import { useCallback, useEffect, useState } from "react";
import { SearchFiltersBar } from "@/components/SearchFilters";
import { ResultsTable } from "@/components/ResultsTable";
import { DetailSheet } from "@/components/DetailSheet";
import { searchLicitaciones, getLicitacion } from "@/lib/api";
import type { Licitacion, LicitacionDetail, SearchFilters } from "@/lib/types";
import { useDebounce } from "@/hooks/useDebounce";
import { FileSearch, ChevronLeft, ChevronRight } from "lucide-react";

const EMPTY_FILTERS: SearchFilters = {
  keyword: "",
  presupuesto_min: null,
  presupuesto_max: null,
  region: "",
  categoria: "",
  estado: "",
  fecha_desde: "",
  fecha_hasta: "",
};

export default function Dashboard() {
  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [results, setResults] = useState<Licitacion[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<LicitacionDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const debouncedKeyword = useDebounce(filters.keyword, 400);
  const debouncedFilters = { ...filters, keyword: debouncedKeyword };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    searchLicitaciones(debouncedFilters, page, pageSize)
      .then((res) => {
        if (!cancelled) {
          setResults(res.results);
          setTotal(res.total);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResults([]);
          setTotal(0);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword, filters.region, filters.categoria, filters.estado, filters.presupuesto_min, filters.presupuesto_max, filters.fecha_desde, filters.fecha_hasta, page, pageSize]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    setDetailLoading(true);

    getLicitacion(selectedId)
      .then((d) => {
        if (!cancelled) {
          setDetail(d);
          setDetailLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setDetailLoading(false);
      });

    return () => { cancelled = true; };
  }, [selectedId]);

  const handleFilterChange = useCallback((f: SearchFilters) => {
    setFilters(f);
    setPage(1);
  }, []);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileSearch className="w-7 h-7 text-blue-600" />
            Licitaciones Públicas
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Encuentra oportunidades de negocio en Mercado Público Chile
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-blue-600">{total}</p>
          <p className="text-xs text-gray-500">resultados</p>
        </div>
      </div>

      {/* Filters */}
      <SearchFiltersBar filters={filters} onChange={handleFilterChange} />

      {/* Results */}
      <ResultsTable
        licitaciones={results}
        loading={loading}
        onSelect={(id) => setSelectedId(id)}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </button>
          <span className="text-sm text-gray-500">
            Página <span className="font-semibold text-gray-900">{page}</span> de{" "}
            <span className="font-semibold text-gray-900">{totalPages}</span>
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center gap-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Siguiente
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Detail slide-over */}
      <DetailSheet
        detail={detail}
        loading={detailLoading}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
