'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Car, UserPlus, ArrowRight, Phone, Mail } from 'lucide-react';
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
}

interface Cliente {
  _id: string;
  nombre: string;
  telefono: string;
  correo: string;
  vehiculos: Vehiculo[];
}

function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

export default function ClientesPage() {
  const { notify } = useToast();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [q, setQ] = useState('');
  const [showClienteModal, setShowClienteModal] = useState(false);
  const [vehiculoClienteId, setVehiculoClienteId] = useState<string | null>(null);

  const [cForm, setCForm] = useState({ nombre: '', telefono: '', correo: '' });
  const [vForm, setVForm] = useState({
    placas: '',
    vin: '',
    marca: '',
    modelo: '',
    anio: String(new Date().getFullYear()),
    color: '',
  });

  async function load(search = q) {
    const data = await apiFetch<Cliente[]>(`/clientes?q=${encodeURIComponent(search)}`);
    setClientes(data);
  }

  useEffect(() => {
    load('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreateCliente(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/clientes', { method: 'POST', body: JSON.stringify(cForm) });
      setCForm({ nombre: '', telefono: '', correo: '' });
      setShowClienteModal(false);
      notify('Cliente registrado correctamente.', 'success');
      load();
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Error al guardar cliente', 'error');
    }
  }

  async function handleCreateVehiculo(e: React.FormEvent) {
    e.preventDefault();
    if (!vehiculoClienteId) return;
    try {
      await apiFetch('/vehiculos', {
        method: 'POST',
        body: JSON.stringify({ ...vForm, cliente: vehiculoClienteId, anio: Number(vForm.anio) }),
      });
      setVForm({ placas: '', vin: '', marca: '', modelo: '', anio: '2024', color: '' });
      setVehiculoClienteId(null);
      notify('Vehículo registrado y asociado al cliente.', 'success');
      load();
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Error al registrar vehículo', 'error');
    }
  }

  return (
    <AppShell
      title="Clientes y vehículos"
      subtitle="Catálogo centralizado de clientes y accesos directos de ingreso"
      actions={
        <button
          onClick={() => setShowClienteModal(true)}
          className="inline-flex items-center gap-2 bg-navy hover:bg-navy-dark text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl shadow-sm"
        >
          <UserPlus className="h-4 w-4" />
          Nuevo cliente
        </button>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(q);
        }}
        className="mb-5 flex gap-2"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, teléfono o correo..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-borderSoft rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy/25"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-white border border-borderSoft rounded-xl text-sm font-semibold text-navy hover:bg-navy-soft transition-colors"
        >
          Buscar
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clientes.map((c) => (
          <div
            key={c._id}
            className="bg-white rounded-2xl border border-borderSoft p-5 shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-full bg-navy-soft text-navy font-bold text-xs flex items-center justify-center shrink-0">
                  {initials(c.nombre)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-navy text-base truncate">{c.nombre}</h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {c.telefono}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <Mail className="h-3 w-3" />
                      {c.correo}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setVehiculoClienteId(c._id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy bg-navy-soft hover:bg-navy hover:text-white px-2.5 py-1.5 rounded-xl transition-colors shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Vehículo
              </button>
            </div>

            <div className="mt-4 pt-3.5 border-t border-borderSoft/70 space-y-2">
              {c.vehiculos.length === 0 ? (
                <p className="text-xs text-muted italic">Sin vehículos registrados.</p>
              ) : (
                c.vehiculos.map((v) => (
                  <div
                    key={v._id}
                    className="flex items-center justify-between gap-2 text-xs bg-surface rounded-xl px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Car className="h-4 w-4 text-navy shrink-0" />
                      <div className="min-w-0">
                        <span className="font-bold text-navy">{v.placas}</span>{' '}
                        <span className="text-slate-700">
                          {v.marca} {v.modelo} {v.anio} ({v.color})
                        </span>
                        <span className="block text-[10px] text-muted font-mono truncate">
                          VIN: {v.vin}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/ordenes/nueva?vehiculo=${v._id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-borderSoft text-[11px] font-semibold text-navy hover:border-navy shrink-0"
                    >
                      Ingresar
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {showClienteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCliente}
            className="bg-white rounded-2xl border border-borderSoft p-6 w-full max-w-md space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-navy">Registrar nuevo cliente</h3>
            <input
              required
              placeholder="Nombre completo"
              value={cForm.nombre}
              onChange={(e) => setCForm({ ...cForm, nombre: e.target.value })}
              className="w-full border border-borderSoft rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              required
              placeholder="Teléfono"
              value={cForm.telefono}
              onChange={(e) => setCForm({ ...cForm, telefono: e.target.value })}
              className="w-full border border-borderSoft rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Correo electrónico"
              value={cForm.correo}
              onChange={(e) => setCForm({ ...cForm, correo: e.target.value })}
              className="w-full border border-borderSoft rounded-xl px-3.5 py-2.5 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClienteModal(false)}
                className="px-4 py-2 rounded-xl border border-borderSoft text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-navy text-white text-sm font-semibold"
              >
                Guardar cliente
              </button>
            </div>
          </form>
        </div>
      )}

      {vehiculoClienteId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateVehiculo}
            className="bg-white rounded-2xl border border-borderSoft p-6 w-full max-w-md space-y-3 shadow-xl"
          >
            <h3 className="text-lg font-bold text-navy">Agregar vehículo</h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Placas (ej. ZAC-123-A)"
                value={vForm.placas}
                onChange={(e) => setVForm({ ...vForm, placas: e.target.value })}
                className="border border-borderSoft rounded-xl px-3 py-2 text-sm uppercase"
              />
              <input
                required
                placeholder="VIN"
                value={vForm.vin}
                onChange={(e) => setVForm({ ...vForm, vin: e.target.value })}
                className="border border-borderSoft rounded-xl px-3 py-2 text-sm uppercase"
              />
              <input
                required
                placeholder="Marca"
                value={vForm.marca}
                onChange={(e) => setVForm({ ...vForm, marca: e.target.value })}
                className="border border-borderSoft rounded-xl px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Modelo"
                value={vForm.modelo}
                onChange={(e) => setVForm({ ...vForm, modelo: e.target.value })}
                className="border border-borderSoft rounded-xl px-3 py-2 text-sm"
              />
              <input
                required
                type="number"
                placeholder="Año"
                value={vForm.anio}
                onChange={(e) => setVForm({ ...vForm, anio: e.target.value })}
                className="border border-borderSoft rounded-xl px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Color"
                value={vForm.color}
                onChange={(e) => setVForm({ ...vForm, color: e.target.value })}
                className="border border-borderSoft rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVehiculoClienteId(null)}
                className="px-4 py-2 rounded-xl border border-borderSoft text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-navy text-white text-sm font-semibold"
              >
                Guardar vehículo
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
