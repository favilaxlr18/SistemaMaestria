'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  PlusCircle,
  Car,
  Users,
  Wrench,
  CheckCircle2,
  DollarSign,
  History,
  UserPlus,
  ArrowUpRight,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch, EstadoOrden } from '@/services/api';

interface DashboardData {
  conteos: Record<EstadoOrden, number>;
  totalOrdenes: number;
  totalClientes: number;
  totalVehiculos: number;
  ingresosTotales: number;
  ordenesRecientes: Array<{
    _id: string;
    folio: string;
    estado: EstadoOrden;
    total: number;
    fechaIngreso: string;
    vehiculo?: { placas: string; marca: string; modelo: string; anio: number };
    cliente?: { nombre: string };
    mecanico?: { nombre: string } | null;
  }>;
}

const PIPELINE: Array<{ key: EstadoOrden; label: string; color: string }> = [
  { key: 'RECIBIDO', label: 'Recibido', color: 'bg-slate-500' },
  { key: 'EN_DIAGNOSTICO', label: 'En diagnóstico', color: 'bg-amber-500' },
  { key: 'EN_REPARACION', label: 'En reparación', color: 'bg-sky-500' },
  { key: 'TERMINADO', label: 'Terminado', color: 'bg-emerald-500' },
  { key: 'ENTREGADO', label: 'Entregado', color: 'bg-navy' },
];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<DashboardData>('/dashboard')
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <AppShell
      title="Panel principal"
      subtitle="Vista general del flujo de vehículos e ingresos del taller"
      actions={
        <Link
          href="/ordenes/nueva"
          className="inline-flex items-center gap-2 bg-navy hover:bg-navy-dark text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Nuevo ingreso
        </Link>
      }
    >
      {error && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {!data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-28 bg-white rounded-2xl border border-borderSoft animate-pulse" />
            ))}
          </div>
          <div className="h-72 bg-white rounded-2xl border border-borderSoft animate-pulse" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              icon={<Car className="h-5 w-5 text-sky-700" />}
              iconBg="bg-sky-50"
              label="Activos en taller"
              value={
                (data.conteos.RECIBIDO || 0) +
                (data.conteos.EN_DIAGNOSTICO || 0) +
                (data.conteos.EN_REPARACION || 0)
              }
              helper={`${data.conteos.RECIBIDO || 0} pendientes de asignar`}
            />
            <KpiCard
              icon={<CheckCircle2 className="h-5 w-5 text-emerald-700" />}
              iconBg="bg-emerald-50"
              label="Listos para entrega"
              value={data.conteos.TERMINADO || 0}
              helper={`${data.conteos.ENTREGADO || 0} entregados`}
            />
            <KpiCard
              icon={<Users className="h-5 w-5 text-navy" />}
              iconBg="bg-navy-soft"
              label="Clientes registrados"
              value={data.totalClientes}
              helper={`${data.totalVehiculos} vehículos en catálogo`}
            />
            <KpiCard
              icon={<DollarSign className="h-5 w-5 text-amber-700" />}
              iconBg="bg-amber-50"
              label="Ingresos cobrados"
              value={`$${data.ingresosTotales.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`}
              helper={`${data.totalOrdenes} órdenes totales`}
            />
          </div>

          {/* Pipeline visual + Acciones rápidas */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-borderSoft p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-bold text-navy text-sm">Flujo de vehículos por estado</h2>
                  <p className="text-xs text-muted">
                    Haz clic en cualquier etapa para filtrar las órdenes
                  </p>
                </div>
                <span className="text-xs font-semibold text-navy bg-navy-soft px-2.5 py-1 rounded-full tabular-nums">
                  {data.totalOrdenes} órdenes
                </span>
              </div>

              {/* Barra proporcional */}
              <div className="h-3 w-full rounded-full bg-surface overflow-hidden flex mb-4">
                {PIPELINE.map((stage) => {
                  const count = data.conteos[stage.key] || 0;
                  const pct = data.totalOrdenes > 0 ? (count / data.totalOrdenes) * 100 : 0;
                  if (pct === 0) return null;
                  return (
                    <div
                      key={stage.key}
                      style={{ width: `${pct}%` }}
                      className={`${stage.color} transition-all`}
                      title={`${stage.label}: ${count}`}
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {PIPELINE.map((stage) => (
                  <Link
                    key={stage.key}
                    href={`/ordenes?estado=${stage.key}`}
                    className="group rounded-xl border border-borderSoft p-3 hover:border-navy hover:bg-surface/60 transition-all"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={`h-2 w-2 rounded-full ${stage.color}`} />
                      <span className="text-[11px] font-medium text-muted truncate">
                        {stage.label}
                      </span>
                    </div>
                    <p className="text-xl font-bold text-navy tabular-nums">
                      {data.conteos[stage.key] || 0}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Acciones rápidas */}
            <div className="bg-white rounded-2xl border border-borderSoft p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="font-bold text-navy text-sm mb-1">Acciones rápidas</h2>
                <p className="text-xs text-muted mb-4">Atajos frecuentes de recepción y control</p>
                <div className="space-y-2.5">
                  <QuickAction
                    href="/ordenes/nueva"
                    icon={<PlusCircle className="h-4 w-4 text-navy" />}
                    title="Registrar ingreso"
                    desc="Generar nueva orden de servicio"
                  />
                  <QuickAction
                    href="/clientes"
                    icon={<UserPlus className="h-4 w-4 text-navy" />}
                    title="Nuevo cliente o vehículo"
                    desc="Dar de alta en catálogo"
                  />
                  <QuickAction
                    href="/historial"
                    icon={<History className="h-4 w-4 text-navy" />}
                    title="Consultar historial"
                    desc="Buscar servicios por placa o VIN"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Órdenes recientes */}
          <div className="bg-white rounded-2xl border border-borderSoft overflow-hidden shadow-xs">
            <div className="px-6 py-4 border-b border-borderSoft flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-navy" />
                <h2 className="font-bold text-navy text-sm">Órdenes recientes</h2>
              </div>
              <Link
                href="/ordenes"
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:underline"
              >
                Ver todas <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface/80 text-left text-[11px] font-semibold text-muted uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3">Folio</th>
                    <th className="px-6 py-3">Vehículo</th>
                    <th className="px-6 py-3">Cliente</th>
                    <th className="px-6 py-3">Mecánico</th>
                    <th className="px-6 py-3">Estado</th>
                    <th className="px-6 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderSoft/70">
                  {data.ordenesRecientes.map((o) => (
                    <tr key={o._id} className="hover:bg-surface/60 transition-colors">
                      <td className="px-6 py-3.5 font-semibold text-navy">
                        <Link href={`/ordenes/${o._id}`} className="hover:underline">
                          {o.folio}
                        </Link>
                      </td>
                      <td className="px-6 py-3.5">
                        {o.vehiculo ? (
                          <div>
                            <span className="font-semibold text-slate-900">{o.vehiculo.placas}</span>
                            <span className="text-xs text-muted block">
                              {o.vehiculo.marca} {o.vehiculo.modelo} {o.vehiculo.anio}
                            </span>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-slate-700">{o.cliente?.nombre || '—'}</td>
                      <td className="px-6 py-3.5 text-muted">
                        {o.mecanico?.nombre || (
                          <span className="inline-block text-xs px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                            Sin asignar
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge estado={o.estado} />
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold tabular-nums text-navy">
                        ${o.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                  {data.ordenesRecientes.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-muted">
                        No hay órdenes registradas todavía.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function KpiCard({
  icon,
  iconBg,
  label,
  value,
  helper,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string | number;
  helper: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-borderSoft p-5 shadow-xs hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
          {label}
        </span>
        <div className={`p-2 rounded-xl ${iconBg}`}>{icon}</div>
      </div>
      <p className="text-2xl font-bold text-navy tabular-nums">{value}</p>
      <p className="text-xs text-muted mt-1">{helper}</p>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  title,
  desc,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-borderSoft hover:border-navy hover:bg-navy-soft/40 transition-all group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-8 w-8 rounded-lg bg-navy-soft flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-navy truncate">{title}</p>
          <p className="text-[11px] text-muted truncate">{desc}</p>
        </div>
      </div>
      <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-navy shrink-0" />
    </Link>
  );
}
