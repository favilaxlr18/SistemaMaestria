'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Printer,
  UserCheck,
  CreditCard,
  RefreshCw,
  Stethoscope,
  Wrench,
  Package,
  Clock,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { StatusBadge } from '@/components/StatusBadge';
import { OrderStepper } from '@/components/OrderStepper';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/ToastProvider';
import { apiFetch, EstadoOrden } from '@/services/api';

interface OrdenDetalle {
  _id: string;
  folio: string;
  fechaIngreso: string;
  fechaEntrega?: string;
  motivo: string;
  estadoFisico: string;
  kmIngreso: number;
  combustible: string;
  estado: EstadoOrden;
  totalManoObra: number;
  totalRefacciones: number;
  total: number;
  vehiculo: { placas: string; vin: string; marca: string; modelo: string; anio: number; color: string };
  cliente: { nombre: string; telefono: string; correo: string };
  mecanico?: { _id: string; nombre: string; especialidad?: string } | null;
  diagnosticos: Array<{ _id: string; descripcion: string; observaciones?: string; fecha: string; autor?: { nombre: string } }>;
  servicios: Array<{ _id: string; descripcion: string; costoManoObra: number; fecha: string }>;
  refacciones: Array<{ _id: string; nombre: string; cantidad: number; precioUnitario: number; subtotal: number }>;
  bitacora: Array<{ _id: string; estadoAnterior?: string; estadoNuevo: string; nota: string; fecha: string; usuario?: { nombre: string } }>;
  pago?: { monto: number; metodo: string; fecha: string };
}

interface MecanicoCarga {
  _id: string;
  nombre: string;
  especialidad: string;
  ordenesActivas: number;
}

interface CatalogoRefaccion {
  _id: string;
  nombre: string;
  precio: number;
}

const SIGUIENTES_ESTADOS: Record<EstadoOrden, EstadoOrden[]> = {
  RECIBIDO: ['EN_DIAGNOSTICO'],
  EN_DIAGNOSTICO: ['EN_REPARACION', 'TERMINADO'],
  EN_REPARACION: ['TERMINADO'],
  TERMINADO: [],
  ENTREGADO: [],
};

export default function OrdenDetallePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { notify } = useToast();
  const [orden, setOrden] = useState<OrdenDetalle | null>(null);
  const [mecanicos, setMecanicos] = useState<MecanicoCarga[]>([]);
  const [catalogo, setCatalogo] = useState<CatalogoRefaccion[]>([]);
  const [tab, setTab] = useState<'diagnostico' | 'servicios' | 'refacciones' | 'bitacora'>('diagnostico');

  const [mecanicoId, setMecanicoId] = useState('');
  const [diagDesc, setDiagDesc] = useState('');
  const [diagObs, setDiagObs] = useState('');
  const [servDesc, setServDesc] = useState('');
  const [servCosto, setServCosto] = useState('');
  const [refNombre, setRefNombre] = useState('');
  const [refCant, setRefCant] = useState('1');
  const [refPrecio, setRefPrecio] = useState('');
  const [nuevoEstado, setNuevoEstado] = useState<EstadoOrden | ''>('');
  const [notaEstado, setNotaEstado] = useState('');
  const [metodoPago, setMetodoPago] = useState<'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA'>('EFECTIVO');

  async function load() {
    const data = await apiFetch<OrdenDetalle>(`/ordenes/${id}`);
    setOrden(data);
    apiFetch<CatalogoRefaccion[]>('/refacciones').then(setCatalogo).catch(() => {});
    if (user?.rol === 'ADMIN') {
      apiFetch<MecanicoCarga[]>('/usuarios/mecanicos').then(setMecanicos).catch(() => {});
    }
  }

  useEffect(() => {
    if (id && user) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  async function runAction(fn: () => Promise<void>, successText: string) {
    try {
      await fn();
      notify(successText, 'success');
      await load();
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Ocurrió un error', 'error');
    }
  }

  if (!orden) {
    return (
      <AppShell title="Detalle de orden" breadcrumb={[{ label: 'Órdenes', href: '/ordenes' }, { label: 'Cargando...' }]}>
        <div className="space-y-4">
          <div className="h-24 bg-white rounded-2xl border border-borderSoft animate-pulse" />
          <div className="h-80 bg-white rounded-2xl border border-borderSoft animate-pulse" />
        </div>
      </AppShell>
    );
  }

  const puedeEditarTecnico = (user?.rol === 'MECANICO' || user?.rol === 'ADMIN') && orden.estado !== 'ENTREGADO';
  const estadosPermitidos = SIGUIENTES_ESTADOS[orden.estado];

  return (
    <AppShell
      title={`Orden ${orden.folio}`}
      subtitle={`${orden.vehiculo.placas} · ${orden.vehiculo.marca} ${orden.vehiculo.modelo} ${orden.vehiculo.anio} · ${orden.cliente.nombre}`}
      breadcrumb={[
        { label: 'Órdenes', href: '/ordenes' },
        { label: orden.folio },
      ]}
      actions={
        <div className="flex items-center gap-2">
          <StatusBadge estado={orden.estado} />
          <button
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-borderSoft bg-white text-xs font-semibold text-navy hover:bg-surface"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Stepper visual del ciclo de vida */}
        <OrderStepper estado={orden.estado} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna principal */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl border border-borderSoft p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm shadow-xs">
              <div>
                <p className="text-[11px] font-semibold text-muted uppercase">Motivo</p>
                <p className="font-medium mt-0.5">{orden.motivo}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-muted uppercase">Estado físico</p>
                <p className="font-medium mt-0.5">{orden.estadoFisico}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-muted uppercase">Km / Combustible</p>
                <p className="font-medium mt-0.5 tabular-nums">
                  {orden.kmIngreso.toLocaleString('es-MX')} km · {orden.combustible}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-muted uppercase">Mecánico</p>
                <p className="font-semibold text-navy mt-0.5">{orden.mecanico?.nombre || 'Sin asignar'}</p>
              </div>
            </div>

            {/* Pestañas */}
            <div className="bg-white rounded-2xl border border-borderSoft overflow-hidden shadow-xs">
              <div className="flex border-b border-borderSoft overflow-x-auto no-print bg-surface/50">
                {(
                  [
                    ['diagnostico', `Diagnóstico (${orden.diagnosticos.length})`, Stethoscope],
                    ['servicios', `Servicios (${orden.servicios.length})`, Wrench],
                    ['refacciones', `Refacciones (${orden.refacciones.length})`, Package],
                    ['bitacora', `Bitácora (${orden.bitacora.length})`, Clock],
                  ] as const
                ).map(([key, label, Icon]) => (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    className={`inline-flex items-center gap-2 px-5 py-3.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                      tab === key
                        ? 'border-navy text-navy bg-white'
                        : 'border-transparent text-muted hover:text-navy'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              <div className="p-5 space-y-4">
                {tab === 'diagnostico' && (
                  <>
                    {puedeEditarTecnico && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          runAction(async () => {
                            await apiFetch(`/ordenes/${id}/diagnosticos`, {
                              method: 'POST',
                              body: JSON.stringify({ descripcion: diagDesc, observaciones: diagObs }),
                            });
                            setDiagDesc('');
                            setDiagObs('');
                          }, 'Diagnóstico guardado correctamente.');
                        }}
                        className="space-y-2.5 bg-surface p-4 rounded-xl border border-borderSoft/70 no-print"
                      >
                        <textarea
                          required
                          rows={2}
                          placeholder="Evaluación técnica / diagnóstico..."
                          value={diagDesc}
                          onChange={(e) => setDiagDesc(e.target.value)}
                          className="w-full border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy/25"
                        />
                        <input
                          placeholder="Observaciones adicionales (opcional)"
                          value={diagObs}
                          onChange={(e) => setDiagObs(e.target.value)}
                          className="w-full border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy/25"
                        />
                        <button className="px-4 py-2 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-semibold transition-colors">
                          Guardar diagnóstico
                        </button>
                      </form>
                    )}

                    <div className="space-y-3">
                      {orden.diagnosticos.length === 0 ? (
                        <p className="text-sm text-muted py-4 text-center">Sin diagnósticos registrados.</p>
                      ) : (
                        orden.diagnosticos.map((d) => (
                          <div key={d._id} className="border border-borderSoft rounded-xl p-4 text-sm">
                            <p className="font-medium text-slate-900">{d.descripcion}</p>
                            {d.observaciones && (
                              <p className="text-xs text-muted mt-1">{d.observaciones}</p>
                            )}
                            <p className="text-[11px] text-muted mt-2">
                              {d.autor?.nombre || 'Mecánico'} · {new Date(d.fecha).toLocaleString('es-MX')}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}

                {tab === 'servicios' && (
                  <>
                    {puedeEditarTecnico && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          runAction(async () => {
                            await apiFetch(`/ordenes/${id}/servicios`, {
                              method: 'POST',
                              body: JSON.stringify({
                                descripcion: servDesc,
                                costoManoObra: Number(servCosto),
                              }),
                            });
                            setServDesc('');
                            setServCosto('');
                          }, 'Servicio agregado y total recalculado.');
                        }}
                        className="flex flex-col sm:flex-row gap-2 bg-surface p-4 rounded-xl border border-borderSoft/70 no-print"
                      >
                        <input
                          required
                          placeholder="Descripción del servicio realizado"
                          value={servDesc}
                          onChange={(e) => setServDesc(e.target.value)}
                          className="flex-1 border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white"
                        />
                        <input
                          required
                          type="number"
                          min={0}
                          step="0.01"
                          placeholder="Mano de obra ($)"
                          value={servCosto}
                          onChange={(e) => setServCosto(e.target.value)}
                          className="w-full sm:w-40 border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white"
                        />
                        <button className="px-4 py-2 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-semibold">
                          Agregar
                        </button>
                      </form>
                    )}

                    <div className="divide-y divide-borderSoft/70">
                      {orden.servicios.map((s) => (
                        <div key={s._id} className="py-3 flex justify-between text-sm">
                          <span>{s.descripcion}</span>
                          <span className="font-semibold text-navy tabular-nums">
                            ${s.costoManoObra.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      ))}
                      {orden.servicios.length === 0 && (
                        <p className="text-sm text-muted py-4 text-center">Sin servicios registrados.</p>
                      )}
                    </div>
                  </>
                )}

                {tab === 'refacciones' && (
                  <>
                    {puedeEditarTecnico && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          runAction(async () => {
                            await apiFetch(`/ordenes/${id}/refacciones`, {
                              method: 'POST',
                              body: JSON.stringify({
                                nombre: refNombre,
                                cantidad: Number(refCant),
                                precioUnitario: Number(refPrecio),
                              }),
                            });
                            setRefNombre('');
                            setRefCant('1');
                            setRefPrecio('');
                          }, 'Refacción agregada y total recalculado.');
                        }}
                        className="space-y-2.5 bg-surface p-4 rounded-xl border border-borderSoft/70 no-print"
                      >
                        {catalogo.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {catalogo.map((item) => (
                              <button
                                key={item._id}
                                type="button"
                                onClick={() => {
                                  setRefNombre(item.nombre);
                                  setRefPrecio(String(item.precio));
                                }}
                                className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-borderSoft text-navy hover:border-navy transition-colors"
                              >
                                + {item.nombre} (${item.precio})
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <input
                            required
                            placeholder="Refacción"
                            value={refNombre}
                            onChange={(e) => setRefNombre(e.target.value)}
                            className="sm:col-span-2 border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white"
                          />
                          <input
                            required
                            type="number"
                            min={1}
                            placeholder="Cant."
                            value={refCant}
                            onChange={(e) => setRefCant(e.target.value)}
                            className="border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white"
                          />
                          <div className="flex gap-2">
                            <input
                              required
                              type="number"
                              min={0}
                              step="0.01"
                              placeholder="Precio ($)"
                              value={refPrecio}
                              onChange={(e) => setRefPrecio(e.target.value)}
                              className="w-full border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white"
                            />
                            <button className="px-3.5 py-2 rounded-xl bg-navy text-white text-xs font-semibold">
                              +
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    <div className="divide-y divide-borderSoft/70">
                      {orden.refacciones.map((r) => (
                        <div key={r._id} className="py-3 flex justify-between text-sm">
                          <span>
                            {r.nombre}{' '}
                            <span className="text-xs text-muted">
                              ({r.cantidad} × ${r.precioUnitario.toFixed(2)})
                            </span>
                          </span>
                          <span className="font-semibold text-navy tabular-nums">
                            ${r.subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      ))}
                      {orden.refacciones.length === 0 && (
                        <p className="text-sm text-muted py-4 text-center">Sin refacciones registradas.</p>
                      )}
                    </div>
                  </>
                )}

                {tab === 'bitacora' && (
                  <ol className="relative border-l-2 border-navy/20 ml-2 space-y-5">
                    {orden.bitacora.map((b) => (
                      <li key={b._id} className="ml-5">
                        <span className="absolute -left-[9px] mt-1 h-4 w-4 rounded-full bg-navy border-4 border-white" />
                        <p className="text-xs font-bold text-navy">{b.estadoNuevo}</p>
                        <p className="text-sm text-slate-700 mt-0.5">{b.nota}</p>
                        <p className="text-[11px] text-muted mt-1">
                          {b.usuario?.nombre || 'Sistema'} · {new Date(b.fecha).toLocaleString('es-MX')}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </div>

          {/* Columna derecha */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-borderSoft p-5 space-y-2.5 text-sm shadow-xs">
              <h3 className="font-bold text-navy mb-2">Resumen de costos</h3>
              <div className="flex justify-between">
                <span className="text-muted">Mano de obra</span>
                <span className="tabular-nums">
                  ${orden.totalManoObra.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Refacciones</span>
                <span className="tabular-nums">
                  ${orden.totalRefacciones.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-borderSoft font-bold text-lg text-navy">
                <span>Total</span>
                <span className="tabular-nums">
                  ${orden.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </span>
              </div>
              {orden.pago && (
                <div className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800">
                  <p className="font-bold">Pagado y entregado</p>
                  <p>
                    Método: {orden.pago.metodo} · ${orden.pago.monto.toFixed(2)}
                  </p>
                  <p>{new Date(orden.pago.fecha).toLocaleString('es-MX')}</p>
                </div>
              )}
            </div>

            {user?.rol === 'ADMIN' && orden.estado !== 'ENTREGADO' && (
              <div className="bg-white rounded-2xl border border-borderSoft p-5 space-y-3 shadow-xs no-print">
                <div className="flex items-center gap-2 font-bold text-navy text-sm">
                  <UserCheck className="h-4 w-4" />
                  Asignar mecánico
                </div>
                <select
                  value={mecanicoId}
                  onChange={(e) => setMecanicoId(e.target.value)}
                  className="w-full border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="">Selecciona un mecánico...</option>
                  {mecanicos.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.nombre} ({m.especialidad}) · {m.ordenesActivas} activas
                    </option>
                  ))}
                </select>
                <button
                  disabled={!mecanicoId}
                  onClick={() =>
                    runAction(
                      () =>
                        apiFetch(`/ordenes/${id}/asignar`, {
                          method: 'PATCH',
                          body: JSON.stringify({ mecanicoId }),
                        }),
                      'Mecánico asignado correctamente.'
                    )
                  }
                  className="w-full py-2.5 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  Confirmar asignación
                </button>
              </div>
            )}

            {puedeEditarTecnico && estadosPermitidos.length > 0 && (
              <div className="bg-white rounded-2xl border border-borderSoft p-5 space-y-3 shadow-xs no-print">
                <div className="flex items-center gap-2 font-bold text-navy text-sm">
                  <RefreshCw className="h-4 w-4" />
                  Actualizar estado
                </div>
                <select
                  value={nuevoEstado}
                  onChange={(e) => setNuevoEstado(e.target.value as EstadoOrden)}
                  className="w-full border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="">Selecciona nuevo estado...</option>
                  {estadosPermitidos.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Nota de avance (opcional)"
                  value={notaEstado}
                  onChange={(e) => setNotaEstado(e.target.value)}
                  className="w-full border border-borderSoft rounded-xl px-3 py-2 text-sm"
                />
                <button
                  disabled={!nuevoEstado}
                  onClick={() =>
                    runAction(async () => {
                      await apiFetch(`/ordenes/${id}/estado`, {
                        method: 'PATCH',
                        body: JSON.stringify({ estado: nuevoEstado, nota: notaEstado }),
                      });
                      setNuevoEstado('');
                      setNotaEstado('');
                    }, 'Estado actualizado. Si pasó a TERMINADO, se notificó al cliente.')
                  }
                  className="w-full py-2.5 rounded-xl bg-navy hover:bg-navy-dark text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                >
                  Actualizar estado
                </button>
              </div>
            )}

            {(user?.rol === 'RECEPCIONISTA' || user?.rol === 'ADMIN') &&
              orden.estado === 'TERMINADO' && (
                <div className="bg-white rounded-2xl border-2 border-emerald-300 p-5 space-y-3 shadow-xs no-print">
                  <div className="flex items-center gap-2 font-bold text-emerald-800 text-sm">
                    <CreditCard className="h-4 w-4" />
                    Registrar entrega y pago
                  </div>
                  <select
                    value={metodoPago}
                    onChange={(e) =>
                      setMetodoPago(e.target.value as 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA')
                    }
                    className="w-full border border-borderSoft rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    <option value="EFECTIVO">Efectivo</option>
                    <option value="TARJETA">Tarjeta</option>
                    <option value="TRANSFERENCIA">Transferencia</option>
                  </select>
                  <button
                    onClick={() =>
                      runAction(
                        () =>
                          apiFetch(`/ordenes/${id}/entrega`, {
                            method: 'POST',
                            body: JSON.stringify({ metodo: metodoPago, monto: orden.total }),
                          }),
                        'Entrega y pago registrados correctamente.'
                      )
                    }
                    className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
                  >
                    Cobrar ${orden.total.toFixed(2)} y entregar vehículo
                  </button>
                </div>
              )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
