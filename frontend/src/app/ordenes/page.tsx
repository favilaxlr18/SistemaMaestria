'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PlusCircle, Eye, Search, LayoutGrid, List, Car } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch, EstadoOrden } from '@/services/api';

interface OrdenItem {
  _id: string;
  folio: string;
  estado: EstadoOrden;
  motivo: string;
  total: number;
  fechaIngreso: string;
  vehiculo?: { placas: string; marca: string; modelo: string; anio: number };
  cliente?: { nombre: string };
  mecanico?: { nombre: string } | null;
}

const ESTADOS: Array<{ value: '' | EstadoOrden; label: string }> = [
  { value: '', label: 'Todos' },
  { value: 'RECIBIDO', label: 'Recibido' },
  { value: 'EN_DIAGNOSTICO', label: 'En diagnóstico' },
  { value: 'EN_REPARACION', label: 'En reparación' },
  { value: 'TERMINADO', label: 'Terminado' },
  { value: 'ENTREGADO', label: 'Entregado' },
];

const KANBAN_COLS: Array<{ estado: EstadoOrden; label: string; accent: string }> = [
  { estado: 'RECIBIDO', label: 'Recibido', accent: 'border-t-slate-400' },
  { estado: 'EN_DIAGNOSTICO', label: 'En diagnóstico', accent: 'border-t-amber-500' },
  { estado: 'EN_REPARACION', label: 'En reparación', accent: 'border-t-sky-500' },
  { estado: 'TERMINADO', label: 'Terminado', accent: 'border-t-emerald-500' },
  { estado: 'ENTREGADO', label: 'Entregado', accent: 'border-t-navy' },
];

function OrdenesContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialEstado = (searchParams.get('estado') as '' | EstadoOrden) || '';

  const [ordenes, setOrdenes] = useState<OrdenItem[]>([]);
  const [estado, setEstado] = useState<'' | EstadoOrden>(initialEstado);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const params = new URLSearchParams();
    if (estado && view === 'table') params.set('estado', estado);
    if (user.rol === 'MECANICO') params.set('mias', 'true');

    apiFetch<OrdenItem[]>(`/ordenes?${params.toString()}`)
      .then(setOrdenes)
      .finally(() => setLoading(false));
  }, [estado, view, user]);

  const filtradas = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ordenes;
    return ordenes.filter(
      (o) =>
        o.folio.toLowerCase().includes(q) ||
        o.vehiculo?.placas.toLowerCase().includes(q) ||
        o.vehiculo?.marca.toLowerCase().includes(q) ||
        o.cliente?.nombre.toLowerCase().includes(q) ||
        o.mecanico?.nombre.toLowerCase().includes(q)
    );
  }, [ordenes, search]);

  return (
    <AppShell
      title={user?.rol === 'MECANICO' ? 'Mis órdenes asignadas' : 'Órdenes de servicio'}
      subtitle="Controla el avance de cada vehículo en vista de lista o tablero"
      actions={
        user?.rol !== 'MECANICO' ? (
          <Link
            href="/ordenes/nueva"
            className="inline-flex items-center gap-2 bg-navy hover:bg-navy-dark text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl shadow-sm"
          >
            <PlusCircle className="h-4 w-4" />
            Nuevo ingreso
          </Link>
        ) : undefined
      }
    >
      {/* Barra de búsqueda + cambio de vista */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por folio, placa, cliente o mecánico..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-borderSoft rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy/25"
          />
        </div>

        <div className="inline-flex rounded-xl bg-white border border-borderSoft p-1 self-start">
          <button
            onClick={() => setView('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              view === 'table' ? 'bg-navy text-white' : 'text-muted hover:text-navy'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Tabla
          </button>
          <button
            onClick={() => {
              setEstado('');
              setView('kanban');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              view === 'kanban' ? 'bg-navy text-white' : 'text-muted hover:text-navy'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Tablero
          </button>
        </div>
      </div>

      {/* Pills de estado (solo en tabla) */}
      {view === 'table' && (
        <div className="flex flex-wrap gap-2 mb-5">
          {ESTADOS.map((e) => (
            <button
              key={e.value}
              onClick={() => setEstado(e.value)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                estado === e.value
                  ? 'bg-navy text-white border-navy shadow-xs'
                  : 'bg-white text-navy border-borderSoft hover:bg-navy-soft'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="h-64 bg-white rounded-2xl border border-borderSoft animate-pulse" />
      ) : view === 'table' ? (
        <div className="bg-white rounded-2xl border border-borderSoft overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface/80 text-left text-[11px] font-semibold text-muted uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Folio</th>
                  <th className="px-5 py-3">Vehículo</th>
                  <th className="px-5 py-3">Cliente</th>
                  <th className="px-5 py-3">Mecánico</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSoft/70">
                {filtradas.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-muted">
                      <Car className="h-8 w-8 mx-auto mb-2 text-borderSoft" />
                      <p className="font-medium text-slate-700">No se encontraron órdenes</p>
                      <p className="text-xs mt-0.5">Prueba con otro filtro o registra un ingreso nuevo.</p>
                    </td>
                  </tr>
                ) : (
                  filtradas.map((o) => (
                    <tr key={o._id} className="hover:bg-surface/60 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-navy">
                        <Link href={`/ordenes/${o._id}`} className="hover:underline">
                          {o.folio}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        {o.vehiculo ? (
                          <div>
                            <span className="font-semibold text-slate-900">{o.vehiculo.placas}</span>
                            <span className="text-xs text-muted block">
                              {o.vehiculo.marca} {o.vehiculo.modelo}
                            </span>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">{o.cliente?.nombre || '—'}</td>
                      <td className="px-5 py-3.5 text-muted">
                        {o.mecanico?.nombre || (
                          <span className="text-xs px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                            Sin asignar
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge estado={o.estado} />
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-navy">
                        ${o.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/ordenes/${o._id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy-soft text-xs font-semibold text-navy hover:bg-navy hover:text-white transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Abrir
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Vista Kanban */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {KANBAN_COLS.map((col) => {
            const colOrders = filtradas.filter((o) => o.estado === col.estado);
            return (
              <div
                key={col.estado}
                className={`bg-white/70 rounded-2xl border border-borderSoft border-t-4 ${col.accent} p-3 flex flex-col min-h-[260px]`}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="text-xs font-bold text-navy uppercase tracking-wide">
                    {col.label}
                  </h3>
                  <span className="text-[11px] font-bold bg-white border border-borderSoft text-navy px-2 py-0.5 rounded-full tabular-nums">
                    {colOrders.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {colOrders.map((o) => (
                    <Link
                      key={o._id}
                      href={`/ordenes/${o._id}`}
                      className="block bg-white rounded-xl border border-borderSoft p-3.5 hover:border-navy hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-navy">{o.folio}</span>
                        <span className="text-xs font-semibold text-slate-700 tabular-nums">
                          ${o.total.toFixed(0)}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-900">
                        {o.vehiculo?.placas} · {o.vehiculo?.marca} {o.vehiculo?.modelo}
                      </p>
                      <p className="text-[11px] text-muted truncate mt-0.5">{o.cliente?.nombre}</p>
                      <p className="text-[11px] text-muted line-clamp-2 mt-2 pt-2 border-t border-borderSoft/60">
                        {o.motivo}
                      </p>
                    </Link>
                  ))}
                  {colOrders.length === 0 && (
                    <p className="text-xs text-muted text-center py-8 italic">Sin órdenes</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}

export default function OrdenesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Cargando órdenes...</div>}>
      <OrdenesContent />
    </Suspense>
  );
}
