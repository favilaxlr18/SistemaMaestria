import { Notificacion } from '../models/Notificacion.js';
import { Types } from 'mongoose';

export async function enviarNotificacionTerminado(params: {
  ordenId: Types.ObjectId;
  folio: string;
  clienteNombre: string;
  clienteCorreo: string;
  vehiculoDescripcion: string;
  total: number;
}) {
  const asunto = `Tu vehículo está listo para entrega · Orden ${params.folio}`;
  const mensaje = `Hola ${params.clienteNombre}, te informamos que el servicio de tu ${params.vehiculoDescripcion} (folio ${params.folio}) ha sido terminado. Total a pagar: $${params.total.toFixed(2)} MXN. Te esperamos en TallerControl.`;

  // Se registra en base de datos y se deja trazabilidad (en producción aquí iría nodemailer/SMTP)
  const notificacion = await Notificacion.create({
    orden: params.ordenId,
    destinatario: params.clienteCorreo,
    asunto,
    mensaje,
    enviada: true,
    fechaEnvio: new Date(),
  });

  console.log(`[Notificación] Enviada a ${params.clienteCorreo} -> ${asunto}`);
  return notificacion;
}
