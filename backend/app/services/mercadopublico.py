"""Client for the Mercado Público API (api.mercadopublico.cl)."""

from __future__ import annotations

import logging
from datetime import date, datetime
from typing import Any

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

BASE_URL = "https://api.mercadopublico.cl/servicios/v1/publico"

# Map CodigoEstado to human-readable
ESTADO_MAP = {
    5: "Publicada",
    6: "Cerrada",
    7: "Desierta",
    8: "Adjudicada",
    18: "Revocada",
    19: "Suspendida",
}

# Map region names from API to cleaner versions
REGION_CLEAN = {
    "Región de Arica y Parinacota": "Arica y Parinacota",
    "Región de Tarapacá": "Tarapacá",
    "Región de Tarapacá ": "Tarapacá",
    "Región de Antofagasta": "Antofagasta",
    "Región de Antofagasta ": "Antofagasta",
    "Región de Atacama": "Atacama",
    "Región de Atacama ": "Atacama",
    "Región de Coquimbo": "Coquimbo",
    "Región de Coquimbo ": "Coquimbo",
    "Región de Valparaíso": "Valparaíso",
    "Región de Valparaíso ": "Valparaíso",
    "Región Metropolitana de Santiago": "Metropolitana",
    "Región del Libertador Gral. Bernardo O'Higgins": "O'Higgins",
    "Región del Libertador Gral. Bernardo O'Higgins ": "O'Higgins",
    "Región del Maule": "Maule",
    "Región del Maule ": "Maule",
    "Región de Ñuble": "Ñuble",
    "Región del Biobío": "Biobío",
    "Región del Biobío ": "Biobío",
    "Región de la Araucanía": "Araucanía",
    "Región de la Araucanía ": "Araucanía",
    "Región de Los Ríos": "Los Ríos",
    "Región de Los Ríos ": "Los Ríos",
    "Región de Los Lagos": "Los Lagos",
    "Región de Los Lagos ": "Los Lagos",
    "Región Aysén del Gral. Carlos Ibáñez del Campo": "Aysén",
    "Región de Magallanes y de la Antártica Chilena": "Magallanes",
}

# Infer category from name/description keywords
CATEGORY_KEYWORDS = {
    "Tecnología": ["software", "sistema", "plataforma", "digital", "tic", "computador", "servidor", "red", "wifi", "ciberseguridad", "informátic", "licencia", "app", "web"],
    "Construcción": ["construcción", "obra", "edificio", "paviment", "camino", "puente", "infraestructura", "reparación", "mejoramiento", "mantención", "asfalto", "hormigón"],
    "Salud": ["hospital", "clínic", "médic", "salud", "farmac", "laboratorio", "ambulancia", "insumo", "quirúrgic", "dental"],
    "Alimentos": ["alimentación", "alimento", "ración", "catering", "comida", "cocina", "nutrición"],
    "Consultoría": ["consultoría", "asesoría", "estudio", "auditoría", "evaluación", "diagnóstico", "plan regulador"],
    "Transporte": ["transporte", "vehículo", "camioneta", "bus", "ambulancia", "arriendo", "combustible"],
    "Educación": ["educación", "escolar", "docente", "capacitación", "formación", "texto", "libro"],
    "Medio Ambiente": ["ambiental", "residuo", "agua", "monitoreo", "contaminación", "reciclaje"],
    "Servicios": ["aseo", "vigilancia", "seguridad", "limpieza", "mantención", "guardia", "servicio"],
}


def _infer_category(name: str, description: str = "") -> str:
    text = (name + " " + description).lower()
    for cat, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in text for kw in keywords):
            return cat
    return "Otros"


def _clean_region(raw: str) -> str:
    return REGION_CLEAN.get(raw.strip(), raw.strip())


def _build_url(codigo: str) -> str:
    return f"https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?qs={codigo}"


def _parse_licitacion_summary(item: dict[str, Any]) -> dict[str, Any]:
    """Parse a list-level item from the API."""
    codigo = item.get("CodigoExterno", "")
    nombre = item.get("Nombre", "")
    estado_code = item.get("CodigoEstado", 0)
    fecha_cierre_str = item.get("FechaCierre")

    fecha_cierre = None
    dias_restantes = -999
    if fecha_cierre_str:
        try:
            fecha_cierre = datetime.fromisoformat(fecha_cierre_str)
            dias_restantes = (fecha_cierre.date() - date.today()).days
        except (ValueError, TypeError):
            pass

    return {
        "id": codigo,
        "codigo": codigo,
        "titulo": nombre,
        "estado": ESTADO_MAP.get(estado_code, f"Estado {estado_code}"),
        "fecha_cierre": fecha_cierre,
        "dias_restantes": dias_restantes,
        "url": _build_url(codigo),
    }


def _parse_licitacion_detail(item: dict[str, Any]) -> dict[str, Any]:
    """Parse a detail-level item from the API."""
    codigo = item.get("CodigoExterno", "")
    nombre = item.get("Nombre", "")
    descripcion = item.get("Descripcion", "")
    estado_code = item.get("CodigoEstado", 0)

    comprador = item.get("Comprador", {})
    organismo = comprador.get("NombreOrganismo", "")
    nombre_unidad = comprador.get("NombreUnidad", "")
    region_raw = comprador.get("RegionUnidad", "")
    region = _clean_region(region_raw) if region_raw else ""

    fechas = item.get("Fechas", {})
    fecha_cierre_str = fechas.get("FechaCierre")
    fecha_pub_str = fechas.get("FechaPublicacion")

    fecha_cierre = None
    dias_restantes = -999
    if fecha_cierre_str:
        try:
            fecha_cierre = datetime.fromisoformat(fecha_cierre_str)
            dias_restantes = (fecha_cierre.date() - date.today()).days
        except (ValueError, TypeError):
            pass

    fecha_publicacion = None
    if fecha_pub_str:
        try:
            fecha_publicacion = datetime.fromisoformat(fecha_pub_str).date()
        except (ValueError, TypeError):
            fecha_publicacion = date.today()

    monto = item.get("MontoEstimado")
    presupuesto = int(monto) if monto and monto > 0 else None

    categoria = _infer_category(nombre, descripcion)

    # Build fechas_clave from Fechas object
    fechas_clave = []
    fecha_labels = {
        "FechaInicio": "Inicio preguntas",
        "FechaFinal": "Fin preguntas",
        "FechaPubRespuestas": "Publicación respuestas",
        "FechaVisitaTerreno": "Visita a terreno",
        "FechaCierre": "Cierre recepción ofertas",
        "FechaActoAperturaTecnica": "Apertura técnica",
        "FechaActoAperturaEconomica": "Apertura económica",
        "FechaEstimadaAdjudicacion": "Adjudicación estimada",
    }
    for key, label in fecha_labels.items():
        val = fechas.get(key)
        if val:
            try:
                fechas_clave.append({"evento": label, "fecha": datetime.fromisoformat(val).date().isoformat()})
            except (ValueError, TypeError):
                pass

    # Items (products/services requested)
    items = item.get("Items", {})
    listado_items = items.get("Listado", []) if isinstance(items, dict) else []
    documentos_requeridos = []
    for it in listado_items:
        if isinstance(it, dict):
            nombre_item = it.get("NombreProducto", it.get("Descripcion", ""))
            if nombre_item:
                documentos_requeridos.append(nombre_item)

    return {
        "id": codigo,
        "codigo": codigo,
        "titulo": nombre,
        "organismo": nombre_unidad or organismo,
        "region": region,
        "categoria": categoria,
        "presupuesto": presupuesto,
        "fecha_publicacion": fecha_publicacion or date.today(),
        "fecha_cierre": fecha_cierre,
        "estado": ESTADO_MAP.get(estado_code, f"Estado {estado_code}"),
        "url": _build_url(codigo),
        "dias_restantes": dias_restantes,
        "descripcion": descripcion,
        "requisitos": [],  # Not available in basic API
        "criterios_evaluacion": [],  # Not available in basic API
        "documentos_requeridos": documentos_requeridos,
        "fechas_clave": fechas_clave,
    }


async def fetch_active_licitaciones(fecha: date | None = None) -> list[dict[str, Any]]:
    """Fetch active licitaciones from Mercado Público API."""
    ticket = settings.mercadopublico_ticket
    if not ticket:
        logger.warning("No Mercado Público ticket configured")
        return []

    params: dict[str, str] = {"ticket": ticket, "estado": "activas"}
    if fecha:
        params["fecha"] = fecha.strftime("%d%m%Y")

    url = f"{BASE_URL}/licitaciones.json"
    results: list[dict[str, Any]] = []

    async with httpx.AsyncClient(timeout=60.0) as client:
        try:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
            raw_list = data.get("Listado", [])
            total = data.get("Cantidad", 0)
            logger.info(f"Fetched {len(raw_list)} of {total} active licitaciones")

            for item in raw_list:
                parsed = _parse_licitacion_summary(item)
                if parsed["fecha_cierre"]:
                    results.append(parsed)

        except httpx.TimeoutException as e:
            logger.warning(f"Mercado Público API timeout: {e}")
        except httpx.HTTPError as e:
            logger.error(f"Error fetching licitaciones: {e}")
        except Exception as e:
            logger.error(f"Unexpected error: {e}")

    return results


async def fetch_licitacion_detail(codigo: str) -> dict[str, Any] | None:
    """Fetch detailed info for a specific licitación."""
    ticket = settings.mercadopublico_ticket
    if not ticket:
        return None

    url = f"{BASE_URL}/licitaciones.json"
    params = {"ticket": ticket, "codigo": codigo}

    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
            listado = data.get("Listado", [])
            if not listado:
                return None
            return _parse_licitacion_detail(listado[0])
        except httpx.HTTPError as e:
            logger.error(f"Error fetching detail for {codigo}: {e}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error fetching {codigo}: {e}")
            return None


async def search_licitaciones(
    keyword: str = "",
    region: str = "",
    categoria: str = "",
    estado: str = "",
    presupuesto_min: int | None = None,
    presupuesto_max: int | None = None,
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[dict[str, Any]], int]:
    """
    Search licitaciones with filters.
    Since the API doesn't support keyword/region filtering,
    we fetch all active and filter locally + cache.
    Returns (results, total).
    """
    # Fetch all active licitaciones (summary level)
    summaries = await fetch_active_licitaciones()

    # For each one we need detail to get organismo, region, presupuesto, etc.
    # This is too many API calls for real-time, so we'll fetch details on-demand
    # For now, return summaries with basic filtering on what we have
    filtered = summaries

    if keyword:
        kw = keyword.lower()
        filtered = [s for s in filtered if kw in s["titulo"].lower()]

    if estado:
        filtered = [s for s in filtered if s["estado"].lower() == estado.lower()]

    # Sort by urgency
    filtered.sort(key=lambda d: (d["dias_restantes"] < 0, abs(d["dias_restantes"]) if d["dias_restantes"] < 0 else d["dias_restantes"]))

    total = len(filtered)
    start = (page - 1) * page_size
    end = start + page_size

    return filtered[start:end], total
