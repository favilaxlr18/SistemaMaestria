import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { OrdenServicio } from '../models/OrdenServicio.js';
import { Refaccion } from '../models/Refaccion.js';
import { AppError } from '../middlewares/errorHandler.js';
import {
  asignarMecanico,
  cambiarEstadoOrden,
  crearOrden,
  recalcularTotales,
  registrarEntregaYPago,
} from '../services/ordenService.js';

export async function listOrdenes(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.estado === 'string' && req.query.estado) {
      filter.estado = req.query.estado;
    }
    if (req.query.mias === 'true' && req.user) {
      filter.mecanico = new Types.ObjectId(req.user.id);
    }
    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      filter.folio = { $regex: req.query.q.trim(), $options: 'i' };
    }

    const ordenes = await OrdenServicio.find(filter)
      .populate('vehiculo')
      .populate('cliente')
      .populate('mecanico', 'nombre especialidad')
      .populate('recepcionista', 'nombre')
      .sort({ createdAt: -1 });

    res.json(ordenes);
  } catch (err) {
    next(err);
  }
}

export async function getOrdenById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const orden = await OrdenServicio.findById(req.params.id)
      .populate('vehiculo')
      .populate('cliente')
      .populate('mecanico', 'nombre especialidad correo')
      .populate('recepcionista', 'nombre')
      .populate('diagnosticos.autor', 'nombre')
      .populate('bitacora.usuario', 'nombre rol');

    if (!orden) throw new AppError('Orden de servicio no encontrada', 404);
    res.json(orden);
  } catch (err) {
    next(err);
  }
}

export async function createOrdenHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orden = await crearOrden(req.body, req.user!.id);
    res.status(201).json(orden);
  } catch (err) {
    next(err);
  }
}

export async function asignarMecanicoHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orden = await asignarMecanico(String(req.params.id), req.body.mecanicoId, req.user!.id);
    res.json(orden);
  } catch (err) {
    next(err);
  }
}

export async function addDiagnosticoHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orden = await OrdenServicio.findById(req.params.id);
    if (!orden) throw new AppError('Orden no encontrada', 404);

    orden.diagnosticos.push({
      descripcion: req.body.descripcion,
      observaciones: req.body.observaciones || '',
      fecha: new Date(),
      autor: new Types.ObjectId(req.user!.id),
    });

    await orden.save();
    res.status(201).json(orden);
  } catch (err) {
    next(err);
  }
}

export async function addServicioHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orden = await OrdenServicio.findById(req.params.id);
    if (!orden) throw new AppError('Orden no encontrada', 404);

    orden.servicios.push({
      descripcion: req.body.descripcion,
      costoManoObra: req.body.costoManoObra,
      fecha: new Date(),
    });
    recalcularTotales(orden);
    await orden.save();
    res.status(201).json(orden);
  } catch (err) {
    next(err);
  }
}

export async function addRefaccionHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orden = await OrdenServicio.findById(req.params.id);
    if (!orden) throw new AppError('Orden no encontrada', 404);

    const subtotal = Number((req.body.cantidad * req.body.precioUnitario).toFixed(2));
    orden.refacciones.push({
      refaccion: req.body.refaccionId ? new Types.ObjectId(req.body.refaccionId) : undefined,
      nombre: req.body.nombre,
      cantidad: req.body.cantidad,
      precioUnitario: req.body.precioUnitario,
      subtotal,
    });
    recalcularTotales(orden);
    await orden.save();
    res.status(201).json(orden);
  } catch (err) {
    next(err);
  }
}

export async function cambiarEstadoHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await cambiarEstadoOrden(
      String(req.params.id),
      req.body.estado,
      req.body.nota || '',
      req.user!.id
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function entregarOrdenHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orden = await registrarEntregaYPago(
      String(req.params.id),
      req.body.metodo,
      req.body.monto,
      req.user!.id
    );
    res.json(orden);
  } catch (err) {
    next(err);
  }
}

export async function listCatalogoRefacciones(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const refacciones = await Refaccion.find({ activo: true }).sort({ nombre: 1 });
    res.json(refacciones);
  } catch (err) {
    next(err);
  }
}
