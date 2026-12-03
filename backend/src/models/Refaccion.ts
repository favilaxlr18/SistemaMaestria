import mongoose, { Schema, Document } from 'mongoose';

export interface IRefaccion extends Document {
  nombre: string;
  precio: number;
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const refaccionSchema = new Schema<IRefaccion>(
  {
    nombre: { type: String, required: true, trim: true },
    precio: { type: Number, required: true, min: 0 },
    activo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Refaccion = mongoose.model<IRefaccion>('Refaccion', refaccionSchema);
