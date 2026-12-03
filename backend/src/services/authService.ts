import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Usuario } from '../models/Usuario.js';
import { env } from '../config/env.js';
import { AppError } from '../middlewares/errorHandler.js';

export async function loginUsuario(correo: string, password: string) {
  const usuario = await Usuario.findOne({ correo: correo.toLowerCase() }).select('+password');
  if (!usuario) {
    throw new AppError('Credenciales inválidas', 401);
  }
  if (!usuario.activo) {
    throw new AppError('La cuenta se encuentra desactivada', 403);
  }

  const valido = await bcrypt.compare(password, usuario.password);
  if (!valido) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const token = jwt.sign({ sub: usuario._id.toString(), rol: usuario.rol }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });

  return {
    token,
    usuario: {
      id: usuario._id.toString(),
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      especialidad: usuario.especialidad,
    },
  };
}
