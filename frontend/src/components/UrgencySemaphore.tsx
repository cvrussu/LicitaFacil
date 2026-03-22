"use client";

import { cn } from "@/lib/utils";

interface Props {
  diasRestantes: number;
}

export function UrgencySemaphore({ diasRestantes }: Props) {
  if (diasRestantes < 0) {
    return (
      <span className={cn("inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold", "bg-gray-100 text-gray-600")}>
        Cerrada
      </span>
    );
  }

  if (diasRestantes <= 2) {
    return (
      <span className={cn("inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold animate-pulse", "bg-red-100 text-red-700")}>
        <span className="w-2 h-2 rounded-full bg-red-500" />
        Urgente ({diasRestantes}d)
      </span>
    );
  }

  if (diasRestantes <= 7) {
    return (
      <span className={cn("inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold", "bg-amber-100 text-amber-700")}>
        <span className="w-2 h-2 rounded-full bg-amber-500" />
        Pronto ({diasRestantes}d)
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold", "bg-emerald-100 text-emerald-700")}>
      <span className="w-2 h-2 rounded-full bg-emerald-500" />
      {diasRestantes}d
    </span>
  );
}
