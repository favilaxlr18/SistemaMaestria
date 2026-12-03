import { Types } from 'mongoose';
import { EstadoOrden, IOrdenServicio, OrdenServicio } from '../models/OrdenServicio.js';
import { Vehiculo } from '../models/Vehiculo.js';
import { Usuario } from '../models/Usuario.js';
import { AppError } from '../middlewares/errorHandler.js';
import { enviarNotificacionTerminado } from './notificacionService.js';

const TRANSICIONES_VALIDAS: Record<EstadoOrden, EstadoOrden[]> = {
  RECIBIDO: ['EN_DIAGNOSTICO'],
  EN_DIAGNOSTICO: ['EN_REPARACION', 'TERMINADO'],
  EN_REPARACION: ['TERMINADO'],
  TERMINADO: ['ENTREGADO'],
  ENTREGADO: [],
};

export function recalcularTotales(orden: IOrdenServicio): void {
  const totalManoObra = orden.servicios.reduce((acc, s) => acc + s.costoManoObra, 0);
  const totalRefacciones = orden.refacciones.reduce((acc, r) => acc + r.subtotal, 0);
  orden.totalManoObra = Number(totalManoObra.toFixed(2));
  orden.totalRefacciones = Number(totalRefacciones.toFixed(2));
  orden.total = Number((totalManoObra + totalRefacciones).toFixed(2));
}

export async function generarFolio(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await OrdenServicio.countDocuments();
  const numero = String(count + 1).padStart(4, '0');
  return `OS-${year}-${numero}`;
}

export async function crearOrden(
  data: {
    vehiculo: string;
    motivo: string;
    estadoFisico: string;
    kmIngreso: number;
    combustible: string;
  },
  recepcionistaId: string
) {
  const vehiculo = await Vehiculo.findById(data.vehiculo).populate('cliente');
  if (!vehiculo) {
    throw new AppError('Vehículo no encontrado', 404);
  }

  const folio = await generarFolio();
  const orden = await OrdenServicio.create({
    folio,
    vehiculo: vehiculo._id,
    cliente: vehiculo.cliente._id,
    recepcionista: new Types.ObjectId(recepcionistaId),
    motivo: data.motivo,
    estadoFisico: data.estadoFisico,
    kmIngreso: data.kmIngreso,
    combustible: data.combustible,
    estado: 'RECIBIDO',
    bitacora: [
      {
        estadoNuevo: 'RECIBIDO',
        nota: 'Ingreso registrado en recepción',
        usuario: new Types.ObjectId(recepcionistaId),
        fecha: new Date(),
      },
    ],
  });

  return orden.populate(['vehiculo', 'cliente', 'recepcionista', 'mecanico']);
}

export async function asignarMecanico(ordenId: string, mecanicoId: string, adminId: string) {
  const orden = await OrdenServicio.findById(ordenId);
  if (!orden) throw new AppError('Orden no encontrada', 404);

  const mecanico = await Usuario.findOne({ _id: mecanicoId, rol: 'MECANICO', activo: true });
  if (!mecanico) throw new AppError('Mecánico no disponible o inactivo', 404);

  const estadoAnterior = orden.estado;
  orden.mecanico = mecanico._id as Types.ObjectId;
  if (orden.estado === 'RECIBIDO') {
    orden.estado = 'EN_DIAGNOSTICO';
  }
  orden.bitacora.push({
    estadoAnterior,
    estadoNuevo: orden.estado,
    nota: `Mecánico asignado: ${mecanico.nombre}`,
    usuario: new Types.ObjectId(adminId),
    fecha: new Date(),
  });

  await orden.save();
  return orden.populate(['vehiculo', 'cliente', 'recepcionista', 'mecanico']);
}

export async function cambiarEstadoOrden(
  ordenId: string,
  nuevoEstado: EstadoOrden,
  nota: string,
  usuarioId: string
) {
  const orden = await OrdenServicio.findById(ordenId).populate(['cliente', 'vehiculo']);
  if (!orden) throw new AppError('Orden no encontrada', 404);

  const permitidos = TRANSICIONES_VALIDAS[orden.estado];
  if (!permitidos.includes(nuevoEstado)) {
    throw new AppError(
      `Transición no permitida de ${orden.estado} a ${nuevoEstado}`,
      400
    );
  }

  const estadoAnterior = orden.estado;
  orden.estado = nuevoEstado;
  orden.bitacora.push({
    estadoAnterior,
    estadoNuevo: nuevoEstado,
    nota: nota || `Estado actualizado a ${nuevoEstado}`,
    usuario: new Types.ObjectId(usuarioId),
    fecha: new Date(),
  });

  await orden.save();

  let notificacion = null;
  if (nuevoEstado === 'TERMINADO') {
    const cliente = orden.cliente as unknown as { nombre: string; correo: string };
    const vehiculo = orden.vehiculo as unknown as { marca: string; modelo: string; anio: number; placas: string };
    notificacion = await enviarNotificacionTerminado({
      ordenId: orden._id as Types.ObjectId,
      folio: orden.folio,
      clienteNombre: cliente.nombre,
      clienteCorreo: cliente.correo,
      vehiculoDescripcion: `${vehiculo.marca} ${vehiculo.modelo} ${vehiculo.anio} (${vehiculo.placas})`,
      total: orden.total,
    });
  }

  return { orden, notificacion };
}

export async function registrarEntregaYPago(
  ordenId: string,
  metodo: 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA',
  monto: number,
  recepcionistaId: string
) {
  const orden = await OrdenServicio.findById(ordenId);
  if (!orden) throw new AppError('Orden no encontrada', 404);

  if (orden.estado !== 'TERMINADO') {
    throw new AppError('Solo se pueden entregar órdenes en estado TERMINADO', 400);
  }

  const ahora = new Date();
  orden.pago = {
    monto,
    metodo,
    fecha: ahora,
    registradoPor: new Types.ObjectId(recepcionistaId),
  };
  orden.fechaEntrega = ahora;
  orden.estado = 'ENTREGADO';
  orden.bitacora.push({
    estadoAnterior: 'TERMINADO',
    estadoNuevo: 'ENTREGADO',
    nota: `Entrega y pago registrado (${metodo} · $${monto.toFixed(2)})`,
    usuario: new Types.ObjectId(recepcionistaId),
    fecha: ahora,
  });

  await orden.save();
  return orden.populate(['vehiculo', 'cliente', 'recepcionista', 'mecanico']);
}
