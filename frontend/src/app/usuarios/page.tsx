'use client';

import React, { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { apiFetch, RolUsuario, Usuario } from '@/services/api';

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({
    nombre: '',
    correo: '',
    password: '',
    rol: 'MECANICO' as RolUsuario,
    especialidad: '',
  });

  async function load() {
    const data = await apiFetch<Usuario[]>('/usuarios');
    setUsuarios(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    try {
      await apiFetch('/usuarios', { method: 'POST', body: JSON.stringify(form) });
      setForm({ nombre: '', correo: '', password: '', rol: 'MECANICO', especialidad: '' });
      setShowModal(false);
      load();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Error al crear usuario');
    }
  }

  async function toggleActivo(u: Usuario) {
    await apiFetch(`/usuarios/${u._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ activo: !u.activo }),
    });
    load();
  }

  return (
    <AppShell
      title="Administración de usuarios"
      subtitle="CU-10 · Control de accesos y roles del personal del taller"
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-navy hover:bg-navy-dark text-white text-sm font-semibold px-4 py-2 rounded-lg"
        >
          <UserPlus className="h-4 w-4" />
          Nuevo usuario
        </button>
      }
    >
      <div className="bg-white rounded-xl border border-borderSoft overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-xs font-semibold text-muted uppercase">
            <tr>
              <th className="px-5 py-3">Nombre</th>
              <th className="px-5 py-3">Correo</th>
              <th className="px-5 py-3">Rol</th>
              <th className="px-5 py-3">Especialidad</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borderSoft">
            {usuarios.map((u) => (
              <tr key={u._id} className="hover:bg-surface/60">
                <td className="px-5 py-3 font-semibold text-navy">{u.nombre}</td>
                <td className="px-5 py-3 text-muted">{u.correo}</td>
                <td className="px-5 py-3">{u.rol}</td>
                <td className="px-5 py-3 text-muted">{u.especialidad || '—'}</td>
                <td className="px-5 py-3">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      u.activo ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => toggleActivo(u)}
                    className="text-xs font-semibold text-navy hover:underline"
                  >
                    {u.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-xl border border-borderSoft p-6 w-full max-w-md space-y-3"
          >
            <h3 className="text-lg font-bold text-navy">Nuevo usuario</h3>
            {err && <p className="text-xs text-red-600">{err}</p>}
            <input
              required
              placeholder="Nombre completo"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full border border-borderSoft rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Correo electrónico"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              className="w-full border border-borderSoft rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              type="password"
              minLength={6}
              placeholder="Contraseña inicial (mín. 6 caracteres)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full border border-borderSoft rounded-lg px-3 py-2 text-sm"
            />
            <select
              value={form.rol}
              onChange={(e) => setForm({ ...form, rol: e.target.value as RolUsuario })}
              className="w-full border border-borderSoft rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="ADMIN">Administrador</option>
              <option value="RECEPCIONISTA">Recepcionista</option>
              <option value="MECANICO">Mecánico</option>
            </select>
            {form.rol === 'MECANICO' && (
              <input
                placeholder="Especialidad (ej. Motor y afinación)"
                value={form.especialidad}
                onChange={(e) => setForm({ ...form, especialidad: e.target.value })}
                className="w-full border border-borderSoft rounded-lg px-3 py-2 text-sm"
              />
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg border border-borderSoft text-sm"
              >
                Cancelar
              </button>
              <button className="px-4 py-2 rounded-lg bg-navy text-white text-sm font-semibold">
                Crear usuario
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
