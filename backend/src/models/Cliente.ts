import mongoose, { Schema, Document } from 'mongoose';

export interface ICliente extends Document {
  nombre: string;
  telefono: string;
  correo: string;
  createdAt: Date;
  updatedAt: Date;
}

const clienteSchema = new Schema<ICliente>(
  {
    nombre: { type: String, required: true, trim: true },
    telefono: { type: String, required: true, trim: true },
    correo: { type: String, required: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

clienteSchema.index({ nombre: 'text', correo: 'text', telefono: 'text' });

export const Cliente = mongoose.model<ICliente>('Cliente', clienteSchema);
