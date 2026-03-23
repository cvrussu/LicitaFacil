"""Search, list and detail endpoints for licitaciones."""

from __future__ import annotations

import asyncio
import logging
from datetime import date, datetime, timezone
from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from app.config import settings
from app.data.mock_licitaciones import get_all as get_mock_data
from app.models.schemas import LicitacionDetail, LicitacionSummary, SearchResponse
from app.services.mercadopublico import fetch_licitacion_detail, fetch_active_licitaciones

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/licitaciones", tags=["Licitaciones"])

# In-memory cache: populated by background refresh
_cache_data: list[dict] = []
_cache_refreshed_at: datetime | None = None
_cache_refreshing: bool = False
_CACHE_TTL_SECONDS = 900  # 15 minutes


def _use_real_api() -> bool:
    return bool(settings.mercadopublico_ticket)


def _cache_is_fresh() -> bool:
    if not _cache_refreshed_at or not _cache_data:
        return False
    age = (datetime.now(timezone.utc) - _cache_refreshed_at).total_seconds()
    return age < _CACHE_TTL_SECONDS


async def _refresh_cache() -> None:
    global _cache_data, _cache_refreshed_at, _cache_refreshing
    if _cache_refreshing:
        return
    _cache_refreshing = True
    try:
        logger.info("Refreshing licitaciones cache from Mercado Público...")
        summaries = await fetch_active_licitaciones()
        if summaries:
            _cache_data = [
                {
                    "id": s["id"],
                    "codigo": s["codigo"],
                    "titulo": s["titulo"],
                    "organismo": "—",
                    "region": "—",
                    "categoria": "—",
                    "presupuesto": None,
                    "fecha_publicacion": date.today(),
                    "fecha_cierre": s["fecha_cierre"],
                    "estado": s["estado"],
                    "url": s["url"],
                    "dias_restantes": s["dias_restantes"],
                    "descripcion": "",
                }
                for s in summaries
            ]
            _cache_refreshed_at = datetime.now(timezone.utc)
            logger.info(f"Cache refreshed: {len(_cache_data)} licitaciones")
        else:
            logger.warning("Cache refresh returned 0 results")
    except Exception as e:
        logger.error(f"Cache refresh failed: {e}")
    finally:
        _cache_refreshing = False


@router.get("", response_model=SearchResponse, summary="Buscar licitaciones")
async def search_licitaciones(
    keyword: str = Query("", description="Palabra clave"),
    presupuesto_min: Optional[int] = Query(None, description="Presupuesto mínimo CLP"),
    presupuesto_max: Optional[int] = Query(None, description="Presupuesto máximo CLP"),
    region: str = Query("", description="Región"),
    categoria: str = Query("", description="Categoría"),
    estado: str = Query("", description="Estado"),
    fecha_desde: Optional[date] = Query(None, description="Fecha cierre desde"),
    fecha_hasta: Optional[date] = Query(None, description="Fecha cierre hasta"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    if _use_real_api():
        if _cache_is_fresh():
            data = list(_cache_data)
        else:
            # Trigger background refresh, return mock data in the meantime
            asyncio.create_task(_refresh_cache())
            if _cache_data:
                # Stale cache is better than no data
                data = list(_cache_data)
            else:
                logger.info("Cache empty, serving mock data while refreshing in background")
                data = get_mock_data()
    else:
        data = get_mock_data()

    # Apply filters
    if keyword:
        kw = keyword.lower()
        data = [
            d for d in data
            if kw in d["titulo"].lower()
            or kw in d.get("descripcion", "").lower()
            or kw in d.get("organismo", "").lower()
        ]

    if presupuesto_min is not None:
        data = [d for d in data if d.get("presupuesto") and d["presupuesto"] >= presupuesto_min]

    if presupuesto_max is not None:
        data = [d for d in data if d.get("presupuesto") and d["presupuesto"] <= presupuesto_max]

    if region and region != "—":
        data = [d for d in data if d.get("region", "").lower() == region.lower()]

    if categoria and categoria != "—":
        data = [d for d in data if d.get("categoria", "").lower() == categoria.lower()]

    if estado:
        data = [d for d in data if d.get("estado", "").lower() == estado.lower()]

    if fecha_desde:
        data = [d for d in data if d.get("fecha_cierre") and d["fecha_cierre"].date() >= fecha_desde]

    if fecha_hasta:
        data = [d for d in data if d.get("fecha_cierre") and d["fecha_cierre"].date() <= fecha_hasta]

    # Sort by urgency
    data.sort(key=lambda d: (d["dias_restantes"] < 0, abs(d["dias_restantes"]) if d["dias_restantes"] < 0 else d["dias_restantes"]))

    total = len(data)
    start = (page - 1) * page_size
    end = start + page_size
    page_data = data[start:end]

    results = [
        LicitacionSummary(
            id=d["id"], codigo=d["codigo"], titulo=d["titulo"],
            organismo=d.get("organismo", "—"), region=d.get("region", "—"),
            categoria=d.get("categoria", "—"),
            presupuesto=d.get("presupuesto"),
            fecha_publicacion=d.get("fecha_publicacion", date.today()),
            fecha_cierre=d["fecha_cierre"], estado=d["estado"], url=d["url"],
            dias_restantes=d["dias_restantes"],
        )
        for d in page_data
    ]

    return SearchResponse(results=results, total=total, page=page, page_size=page_size)


@router.get("/{licitacion_id}", response_model=LicitacionDetail, summary="Detalle de licitación")
async def get_licitacion(licitacion_id: str):
    if _use_real_api():
        detail = await fetch_licitacion_detail(licitacion_id)
        if not detail:
            raise HTTPException(status_code=404, detail="Licitación no encontrada")
        return LicitacionDetail(**detail)

    # Fallback to mock
    data = get_mock_data()
    found = next((d for d in data if d["id"] == licitacion_id), None)
    if not found:
        raise HTTPException(status_code=404, detail="Licitación no encontrada")

    return LicitacionDetail(
        id=found["id"], codigo=found["codigo"], titulo=found["titulo"],
        organismo=found["organismo"], region=found["region"], categoria=found["categoria"],
        presupuesto=found.get("presupuesto"), fecha_publicacion=found["fecha_publicacion"],
        fecha_cierre=found["fecha_cierre"], estado=found["estado"], url=found["url"],
        dias_restantes=found["dias_restantes"], descripcion=found.get("descripcion", ""),
        requisitos=found.get("requisitos", []),
        criterios_evaluacion=found.get("criterios_evaluacion", []),
        documentos_requeridos=found.get("documentos_requeridos", []),
        fechas_clave=found.get("fechas_clave", []),
    )
