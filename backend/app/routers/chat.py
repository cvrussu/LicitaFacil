"""AI chatbot endpoint for licitación Q&A."""

from __future__ import annotations

import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.config import settings
from app.services.mercadopublico import fetch_licitacion_detail

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["Chat IA"])


class ChatRequest(BaseModel):
    licitacion_id: str = Field(..., description="Código de la licitación")
    message: str = Field(..., min_length=1, description="Pregunta del usuario")
    history: list[dict[str, str]] = Field(default_factory=list, description="Historial de conversación")


class ChatResponse(BaseModel):
    reply: str
    model_used: str = ""


def _build_context(detail: dict) -> str:
    """Build context string from licitación detail."""
    parts = [
        f"LICITACIÓN: {detail.get('codigo', '')}",
        f"TÍTULO: {detail.get('titulo', '')}",
        f"ORGANISMO: {detail.get('organismo', '')}",
        f"REGIÓN: {detail.get('region', '')}",
        f"CATEGORÍA: {detail.get('categoria', '')}",
        f"PRESUPUESTO: ${detail.get('presupuesto', 'No informado'):,} CLP" if detail.get('presupuesto') else "PRESUPUESTO: No informado",
        f"ESTADO: {detail.get('estado', '')}",
        f"DÍAS RESTANTES: {detail.get('dias_restantes', '')}",
        f"\nDESCRIPCIÓN:\n{detail.get('descripcion', 'No disponible')}",
    ]

    if detail.get("requisitos"):
        parts.append("\nREQUISITOS:")
        for r in detail["requisitos"]:
            parts.append(f"- {r}")

    if detail.get("criterios_evaluacion"):
        parts.append("\nCRITERIOS DE EVALUACIÓN:")
        for c in detail["criterios_evaluacion"]:
            if isinstance(c, dict):
                parts.append(f"- {c.get('criterio', '')}: {c.get('ponderacion', '')}%")

    if detail.get("documentos_requeridos"):
        parts.append("\nDOCUMENTOS REQUERIDOS:")
        for d in detail["documentos_requeridos"]:
            parts.append(f"- {d}")

    if detail.get("fechas_clave"):
        parts.append("\nFECHAS CLAVE:")
        for f in detail["fechas_clave"]:
            if isinstance(f, dict):
                parts.append(f"- {f.get('evento', '')}: {f.get('fecha', '')}")

    return "\n".join(parts)


@router.post("", response_model=ChatResponse, summary="Chat sobre una licitación")
async def chat_about_licitacion(req: ChatRequest):
    api_key = settings.groq_api_key
    if not api_key:
        raise HTTPException(status_code=503, detail="Servicio de IA no configurado. Configura GROQ_API_KEY.")

    # Get licitación detail
    if settings.mercadopublico_ticket:
        detail = await fetch_licitacion_detail(req.licitacion_id)
    else:
        from app.data.mock_licitaciones import get_all
        all_data = get_all()
        detail = next((d for d in all_data if d["id"] == req.licitacion_id), None)

    if not detail:
        raise HTTPException(status_code=404, detail="Licitación no encontrada")

    context = _build_context(detail)

    system_prompt = f"""Eres un experto en licitaciones públicas chilenas. Tu rol es ayudar a los usuarios a entender y postular a licitaciones del sistema Mercado Público de Chile.

Tienes acceso a la siguiente información de la licitación:

{context}

INSTRUCCIONES:
- Responde en español chileno formal pero amigable.
- Basa tus respuestas SOLO en la información proporcionada de la licitación.
- Si te preguntan algo que no está en los datos, indícalo honestamente.
- Si te piden ayuda para preparar la postulación, da consejos prácticos basados en los criterios de evaluación.
- Sé conciso pero completo. Usa bullet points cuando sea útil.
- Si te preguntan sobre plazos, calcula los días restantes desde hoy."""

    # Build messages for Groq
    messages = [{"role": "system", "content": system_prompt}]
    for h in req.history[-10:]:  # Last 10 messages max
        messages.append({"role": h.get("role", "user"), "content": h.get("content", "")})
    messages.append({"role": "user", "content": req.message})

    # Call Groq
    import httpx
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.groq_model,
                    "messages": messages,
                    "max_tokens": 1024,
                    "temperature": 0.3,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            reply = data["choices"][0]["message"]["content"]
            model = data.get("model", settings.groq_model)
            return ChatResponse(reply=reply, model_used=model)

    except httpx.HTTPStatusError as e:
        logger.error(f"Groq API error: {e.response.status_code} - {e.response.text}")
        raise HTTPException(status_code=502, detail="Error al consultar servicio de IA")
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail="Error interno del chat")
