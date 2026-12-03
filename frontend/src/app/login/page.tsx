'use client';

import React, { useState } from 'react';
import { z } from 'zod';
import {
  Wrench,
  AlertCircle,
  Eye,
  EyeOff,
  ClipboardCheck,
  Cog,
  CheckCircle2,
  Shield,
  UserCheck,
  Hammer,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

const loginSchema = z.object({
  correo: z.string().email('Ingresa un correo válido'),
  password: z.string().min(4, 'Ingresa tu contraseña'),
});

const DEMO_USERS = [
  {
    label: 'Administrador',
    desc: 'Control total',
    correo: 'admin@tallercontrol.mx',
    pass: '123456',
    icon: Shield,
  },
  {
    label: 'Recepcionista',
    desc: 'Ingresos y pagos',
    correo: 'recepcion@tallercontrol.mx',
    pass: '123456',
    icon: UserCheck,
  },
  {
    label: 'Mecánico',
    desc: 'Diagnóstico',
    correo: 'mecanico@tallercontrol.mx',
    pass: '123456',
    icon: Hammer,
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function doLogin(email: string, pass: string) {
    setError('');
    const parsed = loginSchema.safeParse({ correo: email, password: pass });
    if (!parsed.success) {
      setError(parsed.error.errors[0]?.message || 'Verifica tus datos');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, pass);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await doLogin(correo, password);
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* Panel izquierdo */}
      <div className="relative lg:w-[48%] bg-gradient-to-br from-navy via-[#1A315A] to-[#112240] text-white px-8 sm:px-14 lg:px-16 py-10 lg:py-16 flex flex-col justify-between overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl"
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-11 w-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shadow-sm">
              <Wrench className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight block leading-none">
                TallerControl
              </span>
              <p className="text-[10px] font-semibold tracking-widest text-blue-200/80 uppercase mt-1">
                Gestión inteligente de talleres
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 my-10 lg:my-0 space-y-5">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-tight">
            Cada vehículo.
            <br />
            Cada detalle.
            <br />
            <span className="text-sky-300">Bajo control.</span>
          </h1>
          <p className="text-base text-blue-100/85 max-w-md leading-relaxed">
            Controla ingresos, asignaciones, diagnósticos, refacciones y entregas desde una sola
            plataforma clara para todo tu equipo.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2 max-w-md">
            {[
              { icon: ClipboardCheck, step: '01', title: 'Recibe' },
              { icon: Cog, step: '02', title: 'Repara' },
              { icon: CheckCircle2, step: '03', title: 'Entrega' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl bg-white/10 border border-white/10 px-3 py-3 backdrop-blur-xs"
                >
                  <div className="flex items-center justify-between text-sky-300 mb-1.5">
                    <span className="text-[10px] font-bold">{item.step}</span>
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-semibold text-white">{item.title}</p>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-blue-200/75">
          Orden, confianza y un mejor servicio · TallerControl 2026
        </p>
      </div>

      {/* Panel derecho */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[440px] bg-white rounded-2xl border border-borderSoft p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-navy tracking-tight">Accede a tu cuenta</h2>
            <p className="text-sm text-muted mt-1">
              Ingresa tus credenciales o prueba un perfil de demostración.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="correo" className="block text-xs font-semibold text-navy mb-1.5">
                Correo electrónico
              </label>
              <input
                id="correo"
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="usuario@tallercontrol.mx"
                className="w-full rounded-xl border border-borderSoft px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy transition-all"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-navy mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-borderSoft pl-3.5 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/30 focus:border-navy transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy"
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-navy hover:bg-navy-dark text-white font-semibold py-2.5 rounded-xl text-sm shadow-sm transition-all disabled:opacity-60"
            >
              {submitting ? 'Ingresando...' : 'Entrar al sistema'}
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-borderSoft">
            <p className="text-[11px] font-semibold text-muted uppercase tracking-wider mb-3">
              Acceso rápido de demostración
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_USERS.map((d) => {
                const Icon = d.icon;
                return (
                  <button
                    key={d.label}
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setCorreo(d.correo);
                      setPassword(d.pass);
                      doLogin(d.correo, d.pass);
                    }}
                    className="group flex flex-col items-center text-center p-2.5 rounded-xl border border-borderSoft hover:border-navy hover:bg-navy-soft/50 transition-all"
                  >
                    <Icon className="h-4 w-4 text-navy mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-semibold text-navy">{d.label}</span>
                    <span className="text-[10px] text-muted">{d.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
