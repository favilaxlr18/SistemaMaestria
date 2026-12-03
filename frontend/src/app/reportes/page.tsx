'use client';

import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch, EstadoOrden } from '@/services/api';

interface ReporteResp {
  periodo: { desde: string; hasta: string };
  resumen: {
    vehiculosAtendidos: number;
    ordenesEntregadas: number;
    ingresosTotales: number;
    totalManoObra: number;
    totalRefacciones: number;
    porEstado: Record<string, number>;
  };
  ordenes: Array<{
    _id: string;
    folio: string;
    fechaIngreso: string;
    estado: EstadoOrden;
    total: number;
    vehiculo?: { placas: string; marca: string; modelo: string };
    cliente?: { nombre: string };
  }>;
}

export default function ReportesPage() {
  const hoy = new Date().toISOString().slice(0, 10);
  const inicioMes = `${hoy.slice(0, 8)}01`;
  const [desde, setDesde] = useState(inicioMes);
  const [hasta, setHasta] = useState(hoy);
  const [reporte, setReporte] = useState<ReporteResp | null>(null);
  const [error, setError] = useState('');

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const data = await apiFetch<ReporteResp>(`/reportes?desde=${desde}&hasta=${hasta}`);
      setReporte(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al generar reporte');
    }
  }

  return (
    <AppShell
      title="Reportes operativos"
      subtitle="CU-09 · Vehículos atendidos, ingresos y servicios por periodo"
      actions={
        reporte ? (
          <button
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 bg-navy text-white text-xs font-semibold px-4 py-2 rounded-lg"
          >
            <Printer className="h-4 w-4" />
            Exportar PDF / Imprimir
          </button>
        ) : undefined
      }
    >
      <form
        onSubmit={handleGenerate}
        className="no-print bg-white rounded-xl border border-borderSoft p-4 mb-6 flex flex-wrap items-end gap-4"
      >
        <div>
          <label className="block text-xs font-semibold text-navy mb-1">Desde</label>
          <input
            type="date"
            required
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className="border border-borderSoft rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy mb-1">Hasta</label>
          <input
            type="date"
            required
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className="border border-borderSoft rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button className="px-5 py-2 bg-navy hover:bg-navy-dark text-white rounded-lg text-sm font-semibold">
          Generar reporte
        </button>
      </form>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {reporte && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat label="Vehículos atendidos" value={reporte.resumen.vehiculosAtendidos} />
            <Stat label="Órdenes entregadas" value={reporte.resumen.ordenesEntregadas} />
            <Stat
              label="Ingresos cobrados"
              value={`$${reporte.resumen.ingresosTotales.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`}
            />
            <Stat
              label="Mano de obra / Refacciones"
              value={`$${reporte.resumen.totalManoObra.toFixed(0)} / $${reporte.resumen.totalRefacciones.toFixed(0)}`}
            />
          </div>

          <div className="bg-white rounded-xl border border-borderSoft overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface text-left text-xs font-semibold text-muted uppercase">
                <tr>
                  <th className="px-5 py-3">Folio</th>
                  <th className="px-5 py-3">Fecha</th>
                  <th className="px-5 py-3">Vehículo</th>
                  <th className="px-5 py-3">Cliente</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSoft">
                {reporte.ordenes.map((o) => (
                  <tr key={o._id}>
                    <td className="px-5 py-3 font-semibold text-navy">{o.folio}</td>
                    <td className="px-5 py-3 text-muted">
                      {new Date(o.fechaIngreso).toLocaleDateString('es-MX')}
                    </td>
                    <td className="px-5 py-3">
                      {o.vehiculo
                        ? `${o.vehiculo.placas} · ${o.vehiculo.marca} ${o.vehiculo.modelo}`
                        : '—'}
                    </td>
                    <td className="px-5 py-3 text-muted">{o.cliente?.nombre || '—'}</td>
                    <td className="px-5 py-3">
                      <StatusBadge estado={o.estado} />
                    </td>
                    <td className="px-5 py-3 text-right font-semibold">
                      ${o.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-xl border border-borderSoft p-5">
      <p className="text-xs font-semibold text-muted uppercase">{label}</p>
      <p className="text-2xl font-bold text-navy mt-1">{value}</p>
    </div>
  );
}
