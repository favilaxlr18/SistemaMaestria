import mongoose, { Schema, Document } from 'mongoose';

export type RolUsuario = 'ADMIN' | 'RECEPCIONISTA' | 'MECANICO';

export interface IUsuario extends Document {
  nombre: string;
  correo: string;
  password: string;
  rol: RolUsuario;
  especialidad?: string;
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const usuarioSchema = new Schema<IUsuario>(
  {
    nombre: { type: String, required: true, trim: true },
    correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    rol: {
      type: String,
      enum: ['ADMIN', 'RECEPCIONISTA', 'MECANICO'],
      required: true,
    },
    especialidad: { type: String, trim: true, default: '' },
    activo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Usuario = mongoose.model<IUsuario>('Usuario', usuarioSchema);
