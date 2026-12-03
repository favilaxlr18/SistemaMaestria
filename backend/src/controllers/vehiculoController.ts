import { Request, Response, NextFunction } from 'express';
import { Vehiculo } from '../models/Vehiculo.js';
import { Cliente } from '../models/Cliente.js';
import { OrdenServicio } from '../models/OrdenServicio.js';
import { AppError } from '../middlewares/errorHandler.js';

export async function listVehiculos(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const filter = q
      ? {
          $or: [
            { placas: { $regex: q, $options: 'i' } },
            { vin: { $regex: q, $options: 'i' } },
            { marca: { $regex: q, $options: 'i' } },
            { modelo: { $regex: q, $options: 'i' } },
          ],
        }
      : {};

    const vehiculos = await Vehiculo.find(filter).populate('cliente').sort({ createdAt: -1 });
    res.json(vehiculos);
  } catch (err) {
    next(err);
  }
}

export async function createVehiculo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const clienteExiste = await Cliente.findById(req.body.cliente);
    if (!clienteExiste) throw new AppError('Cliente no encontrado', 404);

    const placasNorm = String(req.body.placas).toUpperCase().trim();
    const duplicado = await Vehiculo.findOne({ placas: placasNorm });
    if (duplicado) {
      throw new AppError(`Ya existe un vehículo registrado con las placas ${placasNorm}`, 409);
    }

    const vehiculo = await Vehiculo.create({
      ...req.body,
      placas: placasNorm,
      vin: String(req.body.vin).toUpperCase().trim(),
    });

    const populated = await vehiculo.populate('cliente');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
}

export async function getHistorialVehiculo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      throw new AppError('Ingresa una placa o VIN para consultar el historial', 400);
    }

    const vehiculo = await Vehiculo.findOne({
      $or: [
        { placas: { $regex: `^${q}$`, $options: 'i' } },
        { vin: { $regex: `^${q}$`, $options: 'i' } },
        { placas: { $regex: q, $options: 'i' } },
        { vin: { $regex: q, $options: 'i' } },
      ],
    }).populate('cliente');

    if (!vehiculo) {
      throw new AppError('No se encontró ningún vehículo con esa placa o VIN', 404);
    }

    const ordenes = await OrdenServicio.find({ vehiculo: vehiculo._id })
      .populate('mecanico', 'nombre especialidad')
      .populate('recepcionista', 'nombre')
      .sort({ fechaIngreso: -1 });

    res.json({ vehiculo, ordenes });
  } catch (err) {
    next(err);
  }
}
