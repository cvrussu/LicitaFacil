"use client";

import { ChatWidget } from "./ChatWidget";
import type { LicitacionDetail } from "@/lib/types";
import { formatCLP, formatDate } from "@/lib/utils";
import {
  Calendar,
  CheckSquare,
  ClipboardCopy,
  ExternalLink,
  FileText,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { useCallback, useState } from "react";

interface Props {
  detail: LicitacionDetail | null;
  loading: boolean;
  onClose: () => void;
}

function generatePrompt(d: LicitacionDetail): string {
  const requisitos = d.requisitos.map((r) => `- ${r}`).join("\n");
  const criterios = d.criterios_evaluacion
    .map((c) => `- ${c.criterio}: ${c.ponderacion}%`)
    .join("\n");
  const docs = d.documentos_requeridos.map((doc) => `- ${doc}`).join("\n");

  return `Eres un experto en licitaciones públicas chilenas con amplia experiencia en preparación de propuestas ganadoras.

CONTEXTO DE LA LICITACIÓN:
- Código: ${d.codigo}
- Título: ${d.titulo}
- Organismo: ${d.organismo}
- Región: ${d.region}
- Presupuesto: ${formatCLP(d.presupuesto)}
- Fecha de cierre: ${formatDate(d.fecha_cierre)}

DESCRIPCIÓN:
${d.descripcion}

REQUISITOS:
${requisitos}

CRITERIOS DE EVALUACIÓN:
${criterios}

DOCUMENTOS REQUERIDOS:
${docs}

INSTRUCCIONES:
1. Genera una propuesta técnica estructurada que maximice el puntaje según los criterios de evaluación.
2. Para cada criterio, desarrolla contenido específico que demuestre cumplimiento sobresaliente.
3. Incluye una carta de presentación formal dirigida al organismo.
4. Genera un checklist de documentos con instrucciones para obtener cada uno.
5. Sugiere estrategias para diferenciarse de la competencia.
6. El tono debe ser profesional, formal y orientado a demostrar capacidad y experiencia.

Responde en español chileno formal.`;
}

export function DetailSheet({ detail, loading, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  const copyPrompt = useCallback(() => {
    if (!detail) return;
    navigator.clipboard.writeText(generatePrompt(detail));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [detail]);

  if (!detail && !loading) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div
        className="relative w-full max-w-xl overflow-y-auto animate-slide-in"
        style={{
          background: "var(--surface)",
          boxShadow: "-8px 0 40px rgba(15,23,42,0.12), -1px 0 0 rgba(15,23,42,0.06)",
        }}
      >
        {/* Header */}
        <div
          className="sticky top-0 px-6 py-4 flex items-start justify-between z-10"
          style={{
            background: "var(--surface)",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <div className="pr-4">
            {loading ? (
              <>
                <div className="h-5 bg-gray-200 rounded w-48 animate-pulse" />
                <div className="h-3 bg-gray-200 rounded w-32 animate-pulse mt-2" />
              </>
            ) : (
              <>
                <h2 className="text-lg font-bold text-gray-900">{detail!.titulo}</h2>
                <p className="text-sm text-gray-500 mt-0.5">{detail!.codigo} &middot; {detail!.organismo}</p>
              </>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors shrink-0"
            style={{ background: "transparent" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--surface-2)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded animate-pulse" style={{ width: `${70 + Math.random() * 30}%` }} />
            ))}
          </div>
        ) : detail ? (
          <div className="p-6 space-y-6">
            {/* Quick info cards */}
            <div className="grid grid-cols-2 gap-3">
              <div
                className="rounded-xl p-3"
                style={{
                  background: "rgba(37,99,235,0.06)",
                  border: "1px solid rgba(37,99,235,0.12)",
                }}
              >
                <p className="text-xs text-blue-500 font-semibold uppercase tracking-wide mb-1">Presupuesto</p>
                <p className="text-base font-bold text-blue-900 leading-tight">{formatCLP(detail.presupuesto)}</p>
              </div>
              <div
                className="rounded-xl p-3"
                style={{
                  background: "rgba(217,119,6,0.06)",
                  border: "1px solid rgba(217,119,6,0.12)",
                }}
              >
                <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide mb-1">Cierre</p>
                <p className="text-base font-bold text-amber-900 leading-tight">{formatDate(detail.fecha_cierre)}</p>
                <p className="text-xs text-amber-600 mt-0.5">{detail.dias_restantes > 0 ? `${detail.dias_restantes} días restantes` : "Cerrada"}</p>
              </div>
              <div
                className="rounded-xl p-3"
                style={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--border-card)",
                }}
              >
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Región</p>
                <p className="text-sm font-semibold text-gray-800">{detail.region}</p>
              </div>
              <div
                className="rounded-xl p-3"
                style={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--border-card)",
                }}
              >
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Categoría</p>
                <p className="text-sm font-semibold text-gray-800">{detail.categoria}</p>
              </div>
            </div>

            {/* Description */}
            {detail.descripcion && (
              <section>
                <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  <Target className="w-4 h-4 text-blue-500" />
                  Descripción
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">{detail.descripcion}</p>
              </section>
            )}

            {/* Requirements */}
            {detail.requisitos.length > 0 && (
              <section>
                <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  <CheckSquare className="w-4 h-4 text-emerald-500" />
                  Requisitos
                </h3>
                <ul className="space-y-1.5">
                  {detail.requisitos.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="text-emerald-500 mt-0.5">&#10003;</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Evaluation criteria */}
            {detail.criterios_evaluacion.length > 0 && (
              <section>
                <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  <Target className="w-4 h-4 text-purple-500" />
                  Criterios de evaluación
                </h3>
                <div className="space-y-2">
                  {detail.criterios_evaluacion.map((c, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{c.criterio}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-500 h-2 rounded-full"
                            style={{ width: `${c.ponderacion}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-gray-700 w-10 text-right">{c.ponderacion}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Required documents */}
            {detail.documentos_requeridos.length > 0 && (
              <section>
                <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  <FileText className="w-4 h-4 text-orange-500" />
                  Documentos requeridos
                </h3>
                <ul className="space-y-1.5">
                  {detail.documentos_requeridos.map((d, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="text-gray-400">&#9744;</span>
                      {d}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Key dates */}
            {detail.fechas_clave.length > 0 && (
              <section>
                <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  Fechas clave
                </h3>
                <div className="space-y-1.5">
                  {detail.fechas_clave.map((f, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{f.evento}</span>
                      <span className="font-medium text-gray-800">{formatDate(f.fecha)}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Action buttons */}
            <div className="pt-4 space-y-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
              <a
                href={detail.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full"
              >
                <ExternalLink className="w-4 h-4" />
                Ver en Mercado Público
              </a>

              <ChatWidget licitacionId={detail.id} licitacionTitulo={detail.titulo} />

              <button
                onClick={() => setShowPrompt(!showPrompt)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-300"
                style={{
                  background: "linear-gradient(135deg, #7c3aed 0%, #9333ea 100%)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  boxShadow: showPrompt ? "0 4px 16px rgba(124,58,237,0.35)" : "none",
                }}
              >
                <Sparkles className="w-4 h-4" />
                Generar prompt para IA
              </button>

              {showPrompt && (
                <div className="bg-gray-900 rounded-lg p-4 relative">
                  <button
                    onClick={copyPrompt}
                    className="absolute top-2 right-2 flex items-center gap-1 text-xs bg-gray-700 text-gray-200 px-2 py-1 rounded hover:bg-gray-600 transition-colors"
                  >
                    <ClipboardCopy className="w-3 h-3" />
                    {copied ? "Copiado!" : "Copiar"}
                  </button>
                  <pre className="text-xs text-gray-300 whitespace-pre-wrap max-h-64 overflow-y-auto pr-16 font-mono leading-relaxed">
                    {generatePrompt(detail)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
