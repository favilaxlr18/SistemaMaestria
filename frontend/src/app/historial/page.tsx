'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, Car } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch, EstadoOrden } from '@/services/api';

interface HistorialResp {
  vehiculo: {
    placas: string;
    vin: string;
    marca: string;
    modelo: string;
    anio: number;
    color: string;
    cliente?: { nombre: string; telefono: string; correo: string };
  };
  ordenes: Array<{
    _id: string;
    folio: string;
    fechaIngreso: string;
    motivo: string;
    estado: EstadoOrden;
    total: number;
    mecanico?: { nombre: string } | null;
  }>;
}

function HistorialContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [q, setQ] = useState(initialQ);
  const [result, setResult] = useState<HistorialResp | null>(null);
  const [error, setError] = useState('');

  async function runSearch(term: string) {
    if (!term.trim()) return;
    setError('');
    setResult(null);
    try {
      const data = await apiFetch<HistorialResp>(
        `/vehiculos/historial?q=${encodeURIComponent(term.trim())}`
      );
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al consultar historial');
    }
  }

  useEffect(() => {
    if (initialQ) {
      setQ(initialQ);
      runSearch(initialQ);
    }
  }, [initialQ]);

  return (
    <AppShell
      title="Historial del vehículo"
      subtitle="Consulta todos los servicios previos por placa o VIN"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(q);
        }}
        className="flex gap-2 max-w-lg mb-6"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            required
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ingresa placa (ej. ZAC-482-A) o VIN..."
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-borderSoft rounded-xl text-sm uppercase focus:outline-none focus:ring-2 focus:ring-navy/25"
          />
        </div>
        <button className="px-5 py-2.5 bg-navy hover:bg-navy-dark text-white rounded-xl text-sm font-semibold shadow-sm">
          Consultar
        </button>
      </form>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 max-w-lg">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-borderSoft p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-navy-soft flex items-center justify-center">
                <Car className="h-6 w-6 text-navy" />
              </div>
              <div>
                <h2 className="font-bold text-navy text-lg">
                  {result.vehiculo.placas} · {result.vehiculo.marca} {result.vehiculo.modelo}{' '}
                  {result.vehiculo.anio}
                </h2>
                <p className="text-xs text-muted">
                  VIN: {result.vehiculo.vin} · Color: {result.vehiculo.color}
                </p>
              </div>
            </div>
            {result.vehiculo.cliente && (
              <div className="text-sm text-right">
                <p className="font-semibold text-navy">{result.vehiculo.cliente.nombre}</p>
                <p className="text-xs text-muted">{result.vehiculo.cliente.telefono}</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-borderSoft overflow-hidden shadow-xs">
            <table className="w-full text-sm">
              <thead className="bg-surface/80 text-left text-[11px] font-semibold text-muted uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Folio</th>
                  <th className="px-5 py-3">Fecha</th>
                  <th className="px-5 py-3">Motivo</th>
                  <th className="px-5 py-3">Mecánico</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3 text-right">Costo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSoft/70">
                {result.ordenes.map((o) => (
                  <tr key={o._id} className="hover:bg-surface/60">
                    <td className="px-5 py-3.5 font-semibold text-navy">
                      <Link href={`/ordenes/${o._id}`} className="hover:underline">
                        {o.folio}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-muted">
                      {new Date(o.fechaIngreso).toLocaleDateString('es-MX')}
                    </td>
                    <td className="px-5 py-3.5">{o.motivo}</td>
                    <td className="px-5 py-3.5 text-muted">{o.mecanico?.nombre || '—'}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge estado={o.estado} />
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-navy">
                      ${o.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
                {result.ordenes.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-muted">
                      Este vehículo aún no tiene órdenes registradas.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function HistorialPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Cargando historial...</div>}>
      <HistorialContent />
    </Suspense>
  );
}
