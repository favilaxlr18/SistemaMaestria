'use client';

import { EstadoOrden } from '@/services/api';

const CONFIG: Record<EstadoOrden, { label: string; dot: string; className: string }> = {
  RECIBIDO: {
    label: 'Recibido',
    dot: 'bg-slate-500',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  EN_DIAGNOSTICO: {
    label: 'En diagnóstico',
    dot: 'bg-amber-500',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  EN_REPARACION: {
    label: 'En reparación',
    dot: 'bg-sky-500',
    className: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  TERMINADO: {
    label: 'Terminado',
    dot: 'bg-emerald-500',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  ENTREGADO: {
    label: 'Entregado',
    dot: 'bg-navy',
    className: 'bg-navy-soft text-navy border-navy/20',
  },
};

export function StatusBadge({ estado }: { estado: EstadoOrden }) {
  const item = CONFIG[estado] || CONFIG.RECIBIDO;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${item.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
      {item.label}
    </span>
  );
}
