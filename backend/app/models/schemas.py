"""Pydantic v2 schemas for LicitaFácil."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Licitaciones
# ---------------------------------------------------------------------------

class LicitacionSummary(BaseModel):
    id: str
    codigo: str = Field(..., description="Código Mercado Público (ej: 1234-56-LP24)")
    titulo: str
    organismo: str
    region: str
    categoria: str
    presupuesto: int | None = Field(None, description="Presupuesto en CLP")
    fecha_publicacion: date
    fecha_cierre: datetime
    estado: str
    url: str = Field(..., description="Link directo a mercadopublico.cl")
    dias_restantes: int


class LicitacionDetail(LicitacionSummary):
    descripcion: str = ""
    requisitos: list[str] = Field(default_factory=list)
    criterios_evaluacion: list[dict[str, Any]] = Field(default_factory=list)
    documentos_requeridos: list[str] = Field(default_factory=list)
    fechas_clave: list[dict[str, str]] = Field(default_factory=list)
    ai_resumen: str | None = None
    ai_prompt: str | None = None


class SearchFilters(BaseModel):
    keyword: str = ""
    presupuesto_min: int | None = None
    presupuesto_max: int | None = None
    region: str = ""
    categoria: str = ""
    estado: str = ""
    fecha_desde: date | None = None
    fecha_hasta: date | None = None


class SearchResponse(BaseModel):
    results: list[LicitacionSummary]
    total: int
    page: int
    page_size: int


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------

class HealthResponse(BaseModel):
    status: str = "ok"
    version: str = "1.0.0"
    service: str = "LicitaFácil"
