"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

  // Intersection Observer for scroll animations
  const observerRef = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observerRef.current?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    const els = document.querySelectorAll("[data-animate]");
    els.forEach((el) => observerRef.current?.observe(el));
    return () => observerRef.current?.disconnect();
  }, []);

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
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      {/* Hero glow area */}
      <div className="hero-glow px-6 lg:px-10 pt-10 pb-8 max-w-7xl mx-auto">
        {/* Header */}
        <div
          className="flex items-start justify-between mb-8"
          data-animate
          data-animate-delay="1"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)",
                  boxShadow: "0 4px 14px rgba(37,99,235,0.35)",
                }}
              >
                <FileSearch className="w-5 h-5 text-white" />
              </div>
              <h1
                className="heading-hero text-gray-900"
              >
                Licitaciones Públicas
              </h1>
            </div>
            <p className="text-sm text-gray-500 ml-13" style={{ marginLeft: "52px" }}>
              Encuentra oportunidades de negocio en Mercado Público Chile
            </p>
          </div>

          {/* Stats card */}
          <div
            className="card px-6 py-4 text-right shrink-0 hidden sm:block"
            data-animate
            data-animate-delay="2"
          >
            <p className="stat-number text-blue-600">
              {loading ? (
                <span className="inline-block w-16 h-8 skeleton-shimmer rounded-md" />
              ) : (
                total.toLocaleString("es-CL")
              )}
            </p>
            <p className="text-xs text-gray-400 mt-0.5 font-medium uppercase tracking-wide">resultados</p>
          </div>
        </div>

        {/* Filters */}
        <div data-animate data-animate-delay="2">
          <SearchFiltersBar filters={filters} onChange={handleFilterChange} />
        </div>
      </div>

      {/* Results section */}
      <div className="px-6 lg:px-10 pb-10 max-w-7xl mx-auto space-y-5">
        {/* Results */}
        <div data-animate data-animate-delay="3">
          <ResultsTable
            licitaciones={results}
            loading={loading}
            onSelect={(id) => setSelectedId(id)}
          />
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3" data-animate data-animate-delay="4">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex items-center gap-1.5 px-4 py-2 input-enhanced text-sm text-gray-600 disabled:opacity-40 disabled:cursor-not-allowed hover:text-gray-900"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>
            <span
              className="text-sm text-gray-400 px-3 py-2 rounded-lg"
              style={{ background: "var(--surface)", border: "1px solid var(--border-card)" }}
            >
              <span className="font-semibold text-gray-700">{page}</span>
              <span className="mx-1.5 text-gray-300">/</span>
              <span className="font-semibold text-gray-700">{totalPages}</span>
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="flex items-center gap-1.5 px-4 py-2 input-enhanced text-sm text-gray-600 disabled:opacity-40 disabled:cursor-not-allowed hover:text-gray-900"
            >
              Siguiente
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Detail slide-over */}
      <DetailSheet
        detail={detail}
        loading={detailLoading}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
