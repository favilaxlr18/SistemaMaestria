import { Request, Response, NextFunction } from 'express';
import { OrdenServicio } from '../models/OrdenServicio.js';
import { Cliente } from '../models/Cliente.js';
import { Vehiculo } from '../models/Vehiculo.js';
import { AppError } from '../middlewares/errorHandler.js';

export async function getDashboardStats(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [porEstado, totalClientes, totalVehiculos, ordenesRecientes, ingresosMes] =
      await Promise.all([
        OrdenServicio.aggregate([{ $group: { _id: '$estado', count: { $sum: 1 } } }]),
        Cliente.countDocuments(),
        Vehiculo.countDocuments(),
        OrdenServicio.find()
          .populate('vehiculo', 'placas marca modelo anio')
          .populate('cliente', 'nombre')
          .populate('mecanico', 'nombre')
          .sort({ createdAt: -1 })
          .limit(8),
        OrdenServicio.aggregate([
          { $match: { estado: 'ENTREGADO', 'pago.monto': { $gt: 0 } } },
          { $group: { _id: null, total: { $sum: '$pago.monto' } } },
        ]),
      ]);

    const conteos: Record<string, number> = {
      RECIBIDO: 0,
      EN_DIAGNOSTICO: 0,
      EN_REPARACION: 0,
      TERMINADO: 0,
      ENTREGADO: 0,
    };
    for (const item of porEstado) {
      conteos[item._id] = item.count;
    }

    res.json({
      conteos,
      totalOrdenes: Object.values(conteos).reduce((a, b) => a + b, 0),
      totalClientes,
      totalVehiculos,
      ingresosTotales: ingresosMes[0]?.total || 0,
      ordenesRecientes,
    });
  } catch (err) {
    next(err);
  }
}

export async function generarReporte(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const desde = new Date(String(req.query.desde));
    const hasta = new Date(String(req.query.hasta));
    hasta.setHours(23, 59, 59, 999);

    if (isNaN(desde.getTime()) || isNaN(hasta.getTime()) || desde > hasta) {
      throw new AppError('Rango de fechas inválido', 400);
    }

    const ordenes = await OrdenServicio.find({
      fechaIngreso: { $gte: desde, $lte: hasta },
    })
      .populate('vehiculo', 'placas marca modelo anio')
      .populate('cliente', 'nombre')
      .populate('mecanico', 'nombre')
      .sort({ fechaIngreso: -1 });

    const entregadas = ordenes.filter((o) => o.estado === 'ENTREGADO');
    const ingresos = entregadas.reduce((acc, o) => acc + (o.pago?.monto || o.total), 0);
    const totalManoObra = ordenes.reduce((acc, o) => acc + o.totalManoObra, 0);
    const totalRefacciones = ordenes.reduce((acc, o) => acc + o.totalRefacciones, 0);

    const porEstado: Record<string, number> = {};
    for (const o of ordenes) {
      porEstado[o.estado] = (porEstado[o.estado] || 0) + 1;
    }

    res.json({
      periodo: { desde, hasta },
      resumen: {
        vehiculosAtendidos: ordenes.length,
        ordenesEntregadas: entregadas.length,
        ingresosTotales: Number(ingresos.toFixed(2)),
        totalManoObra: Number(totalManoObra.toFixed(2)),
        totalRefacciones: Number(totalRefacciones.toFixed(2)),
        porEstado,
      },
      ordenes,
    });
  } catch (err) {
    next(err);
  }
}
