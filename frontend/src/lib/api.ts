import { API_BASE } from "./constants";
import type { ChatMessage, ChatResponse, LicitacionDetail, SearchFilters, SearchResponse } from "./types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export async function searchLicitaciones(
  filters: Partial<SearchFilters>,
  page = 1,
  pageSize = 20
): Promise<SearchResponse> {
  const params = new URLSearchParams();
  if (filters.keyword) params.set("keyword", filters.keyword);
  if (filters.presupuesto_min != null) params.set("presupuesto_min", String(filters.presupuesto_min));
  if (filters.presupuesto_max != null) params.set("presupuesto_max", String(filters.presupuesto_max));
  if (filters.region) params.set("region", filters.region);
  if (filters.categoria) params.set("categoria", filters.categoria);
  if (filters.estado) params.set("estado", filters.estado);
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  params.set("page", String(page));
  params.set("page_size", String(pageSize));

  return request<SearchResponse>(`/licitaciones?${params.toString()}`);
}

export async function getLicitacion(id: string): Promise<LicitacionDetail> {
  return request<LicitacionDetail>(`/licitaciones/${id}`);
}

export async function chatAboutLicitacion(
  licitacionId: string,
  message: string,
  history: ChatMessage[]
): Promise<ChatResponse> {
  return request<ChatResponse>("/chat", {
    method: "POST",
    body: JSON.stringify({
      licitacion_id: licitacionId,
      message,
      history,
    }),
  });
}
