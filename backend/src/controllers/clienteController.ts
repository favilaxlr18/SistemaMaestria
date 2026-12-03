import { Request, Response, NextFunction } from 'express';
import { Cliente } from '../models/Cliente.js';
import { Vehiculo } from '../models/Vehiculo.js';
import { AppError } from '../middlewares/errorHandler.js';

export async function listClientes(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const filter = q
      ? {
          $or: [
            { nombre: { $regex: q, $options: 'i' } },
            { telefono: { $regex: q, $options: 'i' } },
            { correo: { $regex: q, $options: 'i' } },
          ],
        }
      : {};

    const clientes = await Cliente.find(filter).sort({ createdAt: -1 }).lean();
    const vehiculos = await Vehiculo.find({
      cliente: { $in: clientes.map((c) => c._id) },
    }).lean();

    const vehiculosPorCliente = new Map<string, typeof vehiculos>();
    for (const v of vehiculos) {
      const key = v.cliente.toString();
      const arr = vehiculosPorCliente.get(key) || [];
      arr.push(v);
      vehiculosPorCliente.set(key, arr);
    }

    const result = clientes.map((c) => ({
      ...c,
      vehiculos: vehiculosPorCliente.get(c._id.toString()) || [],
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function createCliente(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cliente = await Cliente.create(req.body);
    res.status(201).json(cliente);
  } catch (err) {
    next(err);
  }
}

export async function updateCliente(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cliente = await Cliente.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!cliente) throw new AppError('Cliente no encontrado', 404);
    res.json(cliente);
  } catch (err) {
    next(err);
  }
}
