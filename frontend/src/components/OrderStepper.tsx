'use client';

import { Check } from 'lucide-react';
import { EstadoOrden } from '@/services/api';

const STEPS: Array<{ key: EstadoOrden; label: string }> = [
  { key: 'RECIBIDO', label: 'Recibido' },
  { key: 'EN_DIAGNOSTICO', label: 'Diagnóstico' },
  { key: 'EN_REPARACION', label: 'Reparación' },
  { key: 'TERMINADO', label: 'Terminado' },
  { key: 'ENTREGADO', label: 'Entregado' },
];

export function OrderStepper({ estado }: { estado: EstadoOrden }) {
  const currentIdx = STEPS.findIndex((s) => s.key === estado);

  return (
    <div className="bg-white rounded-2xl border border-borderSoft p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 overflow-x-auto">
        {STEPS.map((step, idx) => {
          const done = idx < currentIdx;
          const active = idx === currentIdx;
          return (
            <div key={step.key} className="flex items-center flex-1 min-w-[100px] last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    done
                      ? 'bg-emerald-600 text-white'
                      : active
                        ? 'bg-navy text-white ring-4 ring-navy/15'
                        : 'bg-surface text-muted border border-borderSoft'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : idx + 1}
                </div>
                <span
                  className={`text-[11px] font-semibold whitespace-nowrap ${
                    active ? 'text-navy' : done ? 'text-emerald-700' : 'text-muted'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-2 -mt-5 rounded-full transition-colors ${
                    idx < currentIdx ? 'bg-emerald-500' : 'bg-borderSoft'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
