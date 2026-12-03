import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { RolUsuario, Usuario } from '../models/Usuario.js';

export interface AuthUser {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Token de autenticación requerido' });
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    const usuario = await Usuario.findById(payload.sub);
    if (!usuario || !usuario.activo) {
      res.status(401).json({ message: 'Sesión inválida o cuenta desactivada' });
      return;
    }
    req.user = {
      id: usuario._id.toString(),
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
    };
    next();
  } catch {
    res.status(401).json({ message: 'Token expirado o inválido' });
  }
}

export function authorize(...roles: RolUsuario[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'No autenticado' });
      return;
    }
    if (!roles.includes(req.user.rol)) {
      res.status(403).json({ message: 'No tienes permisos para realizar esta acción' });
      return;
    }
    next();
  };
}
