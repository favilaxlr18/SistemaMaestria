import mongoose, { Schema, Document, Types } from 'mongoose';

export interface INotificacion extends Document {
  orden: Types.ObjectId;
  destinatario: string;
  asunto: string;
  mensaje: string;
  enviada: boolean;
  fechaEnvio: Date;
}

const notificacionSchema = new Schema<INotificacion>(
  {
    orden: { type: Schema.Types.ObjectId, ref: 'OrdenServicio', required: true, index: true },
    destinatario: { type: String, required: true, trim: true },
    asunto: { type: String, required: true, trim: true },
    mensaje: { type: String, required: true, trim: true },
    enviada: { type: Boolean, default: true },
    fechaEnvio: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Notificacion = mongoose.model<INotificacion>('Notificacion', notificacionSchema);
