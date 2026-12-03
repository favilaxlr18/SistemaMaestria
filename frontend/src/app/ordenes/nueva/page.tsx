'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Printer, CheckCircle2, ArrowRight, Fuel } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useToast } from '@/components/ToastProvider';
import { apiFetch } from '@/services/api';

interface Vehiculo {
  _id: string;
  placas: string;
  vin: string;
  marca: string;
  modelo: string;
  anio: number;
  color: string;
  cliente?: { nombre: string; telefono: string };
}

interface OrdenCreada {
  _id: string;
  folio: string;
  fechaIngreso: string;
  motivo: string;
  estadoFisico: string;
  kmIngreso: number;
  combustible: string;
  vehiculo: Vehiculo;
  cliente: { nombre: string; telefono: string; correo: string };
}

const COMBUSTIBLE = [
  { label: 'Vacío', pct: 5 },
  { label: '1/4', pct: 25 },
  { label: '1/2', pct: 50 },
  { label: '3/4', pct: 75 },
  { label: 'Lleno', pct: 100 },
] as const;

function NuevaOrdenContent() {
  const searchParams = useSearchParams();
  const preselected = searchParams.get('vehiculo') || '';
  const { notify } = useToast();

  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [vehiculoId, setVehiculoId] = useState(preselected);
  const [motivo, setMotivo] = useState('');
  const [estadoFisico, setEstadoFisico] = useState('');
  const [kmIngreso, setKmIngreso] = useState('');
  const [combustible, setCombustible] = useState<string>('1/2');
  const [creada, setCreada] = useState<OrdenCreada | null>(null);

  useEffect(() => {
    apiFetch<Vehiculo[]>('/vehiculos').then(setVehiculos);
  }, []);

  const nivelActual = COMBUSTIBLE.find((c) => c.label === combustible) || COMBUSTIBLE[2];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const orden = await apiFetch<OrdenCreada>('/ordenes', {
        method: 'POST',
        body: JSON.stringify({
          vehiculo: vehiculoId,
          motivo,
          estadoFisico,
          kmIngreso: Number(kmIngreso),
          combustible,
        }),
      });
      setCreada(orden);
      notify(`Orden ${orden.folio} generada correctamente.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al registrar ingreso', 'error');
    }
  }

  return (
    <AppShell
      title="Nuevo ingreso"
      subtitle="Registra la llegada del vehículo y genera su comprobante en segundos"
      breadcrumb={[
        { label: 'Órdenes', href: '/ordenes' },
        { label: 'Nuevo ingreso' },
      ]}
    >
      {creada ? (
        <div className="bg-white rounded-2xl border border-borderSoft p-6 sm:p-8 max-w-2xl mx-auto shadow-xs">
          <div className="flex items-center gap-3 text-emerald-700 mb-4 no-print">
            <CheckCircle2 className="h-6 w-6" />
            <h2 className="text-lg font-bold">Comprobante de ingreso generado</h2>
          </div>

          <div className="border border-borderSoft rounded-xl p-5 space-y-3 text-sm">
            <div className="flex justify-between border-b border-borderSoft pb-3">
              <div>
                <p className="font-bold text-navy text-lg">TallerControl</p>
                <p className="text-xs text-muted">Comprobante de recepción de vehículo</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-navy">{creada.folio}</p>
                <p className="text-xs text-muted">
                  {new Date(creada.fechaIngreso).toLocaleString('es-MX')}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted">Cliente</p>
                <p className="font-semibold">{creada.cliente.nombre}</p>
                <p className="text-xs text-muted">{creada.cliente.telefono}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Vehículo</p>
                <p className="font-semibold">
                  {creada.vehiculo.marca} {creada.vehiculo.modelo} {creada.vehiculo.anio}
                </p>
                <p className="text-xs text-muted">
                  Placas: {creada.vehiculo.placas} · VIN: {creada.vehiculo.vin}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Kilometraje</p>
                <p className="font-medium tabular-nums">
                  {creada.kmIngreso.toLocaleString('es-MX')} km
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Combustible</p>
                <p className="font-medium">{creada.combustible}</p>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted">Motivo de ingreso</p>
              <p>{creada.motivo}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Estado físico de recepción</p>
              <p>{creada.estadoFisico}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3 no-print">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-borderSoft text-sm font-semibold text-navy hover:bg-navy-soft"
            >
              <Printer className="h-4 w-4" />
              Imprimir comprobante
            </button>
            <Link
              href={`/ordenes/${creada._id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy text-white text-sm font-semibold"
            >
              Ir a la orden
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-borderSoft p-6 sm:p-8 max-w-2xl space-y-5 shadow-xs"
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-navy">Vehículo</label>
              <Link href="/clientes" className="text-xs font-semibold text-navy hover:underline">
                + Registrar nuevo cliente/vehículo
              </Link>
            </div>
            <select
              required
              value={vehiculoId}
              onChange={(e) => setVehiculoId(e.target.value)}
              className="w-full border border-borderSoft rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy/25"
            >
              <option value="">Selecciona un vehículo por placa o modelo...</option>
              {vehiculos.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.placas} · {v.marca} {v.modelo} {v.anio} — {v.cliente?.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                Kilometraje de ingreso
              </label>
              <input
                required
                type="number"
                min={0}
                value={kmIngreso}
                onChange={(e) => setKmIngreso(e.target.value)}
                placeholder="Ej. 54200"
                className="w-full border border-borderSoft rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy">
                  <Fuel className="h-3.5 w-3.5" />
                  Nivel de combustible
                </label>
                <span className="text-xs font-bold text-navy">{combustible}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface overflow-hidden mb-2">
                <div
                  className="h-full bg-navy rounded-full transition-all duration-300"
                  style={{ width: `${nivelActual.pct}%` }}
                />
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {COMBUSTIBLE.map((nivel) => (
                  <button
                    key={nivel.label}
                    type="button"
                    onClick={() => setCombustible(nivel.label)}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      combustible === nivel.label
                        ? 'bg-navy text-white border-navy'
                        : 'bg-white text-navy border-borderSoft hover:bg-navy-soft'
                    }`}
                  >
                    {nivel.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy mb-1.5">
              Motivo de ingreso / falla reportada
            </label>
            <textarea
              required
              rows={3}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Describe el servicio solicitado o síntoma reportado por el cliente..."
              className="w-full border border-borderSoft rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy mb-1.5">
              Estado físico del vehículo
            </label>
            <textarea
              required
              rows={2}
              value={estadoFisico}
              onChange={(e) => setEstadoFisico(e.target.value)}
              placeholder="Golpes, rayones, accesorios, tapones, herramienta..."
              className="w-full border border-borderSoft rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-navy hover:bg-navy-dark text-white font-semibold px-6 py-2.5 rounded-xl text-sm shadow-sm transition-colors"
            >
              Generar orden de servicio
            </button>
          </div>
        </form>
      )}
    </AppShell>
  );
}

export default function NuevaOrdenPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Cargando formulario...</div>}>
      <NuevaOrdenContent />
    </Suspense>
  );
}
