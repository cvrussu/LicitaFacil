export interface Licitacion {
  id: string;
  codigo: string;
  titulo: string;
  organismo: string;
  region: string;
  categoria: string;
  presupuesto: number | null;
  fecha_publicacion: string;
  fecha_cierre: string;
  estado: string;
  url: string;
  dias_restantes: number;
}

export interface LicitacionDetail extends Licitacion {
  descripcion: string;
  requisitos: string[];
  criterios_evaluacion: { criterio: string; ponderacion: number }[];
  documentos_requeridos: string[];
  fechas_clave: { evento: string; fecha: string }[];
  ai_resumen: string | null;
  ai_prompt: string | null;
}

export interface SearchFilters {
  keyword: string;
  presupuesto_min: number | null;
  presupuesto_max: number | null;
  region: string;
  categoria: string;
  estado: string;
  fecha_desde: string;
  fecha_hasta: string;
}

export interface SearchResponse {
  results: Licitacion[];
  total: number;
  page: number;
  page_size: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  reply: string;
  model_used: string;
}
