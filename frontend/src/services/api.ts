const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export type RolUsuario = 'ADMIN' | 'RECEPCIONISTA' | 'MECANICO';
export type EstadoOrden =
  | 'RECIBIDO'
  | 'EN_DIAGNOSTICO'
  | 'EN_REPARACION'
  | 'TERMINADO'
  | 'ENTREGADO';

export interface Usuario {
  id: string;
  _id?: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  especialidad?: string;
  activo?: boolean;
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('tc_token');
}

export function setSession(token: string, usuario: Usuario): void {
  localStorage.setItem('tc_token', token);
  localStorage.setItem('tc_user', JSON.stringify(usuario));
}

export function clearSession(): void {
  localStorage.removeItem('tc_token');
  localStorage.removeItem('tc_user');
}

export function getStoredUser(): Usuario | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('tc_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Usuario;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined' && !path.includes('/auth/login')) {
      clearSession();
      window.location.href = '/login';
    }
    throw new Error(data.message || 'Error en la petición');
  }
  return data as T;
}
