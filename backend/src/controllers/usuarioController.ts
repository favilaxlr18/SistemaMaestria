import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { Usuario } from '../models/Usuario.js';
import { OrdenServicio } from '../models/OrdenServicio.js';
import { AppError } from '../middlewares/errorHandler.js';

export async function listUsuarios(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const usuarios = await Usuario.find().sort({ createdAt: -1 });
    res.json(usuarios);
  } catch (err) {
    next(err);
  }
}

export async function listMecanicosConCarga(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const mecanicos = await Usuario.find({ rol: 'MECANICO', activo: true }).sort({ nombre: 1 });
    const cargas = await OrdenServicio.aggregate([
      {
        $match: {
          mecanico: { $ne: null },
          estado: { $in: ['EN_DIAGNOSTICO', 'EN_REPARACION'] },
        },
      },
      { $group: { _id: '$mecanico', activas: { $sum: 1 } } },
    ]);

    const cargaMap = new Map(cargas.map((c) => [c._id.toString(), c.activas as number]));
    const result = mecanicos.map((m) => ({
      _id: m._id,
      nombre: m.nombre,
      correo: m.correo,
      especialidad: m.especialidad || 'General',
      ordenesActivas: cargaMap.get(m._id.toString()) || 0,
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function createUsuario(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { nombre, correo, password, rol, especialidad } = req.body;
    const existe = await Usuario.findOne({ correo: correo.toLowerCase() });
    if (existe) {
      throw new AppError('El correo ya está registrado', 409);
    }

    const hash = await bcrypt.hash(password, 10);
    const usuario = await Usuario.create({
      nombre,
      correo: correo.toLowerCase(),
      password: hash,
      rol,
      especialidad: especialidad || '',
    });

    res.status(201).json({
      _id: usuario._id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      especialidad: usuario.especialidad,
      activo: usuario.activo,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUsuario(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const updates: Record<string, unknown> = { ...req.body };

    if (typeof updates.password === 'string' && updates.password.length > 0) {
      updates.password = await bcrypt.hash(updates.password, 10);
    } else {
      delete updates.password;
    }

    const usuario = await Usuario.findByIdAndUpdate(id, updates, { new: true });
    if (!usuario) throw new AppError('Usuario no encontrado', 404);

    res.json(usuario);
  } catch (err) {
    next(err);
  }
}
