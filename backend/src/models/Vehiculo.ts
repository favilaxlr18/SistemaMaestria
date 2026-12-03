import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IVehiculo extends Document {
  cliente: Types.ObjectId;
  placas: string;
  vin: string;
  marca: string;
  modelo: string;
  anio: number;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

const vehiculoSchema = new Schema<IVehiculo>(
  {
    cliente: { type: Schema.Types.ObjectId, ref: 'Cliente', required: true, index: true },
    placas: { type: String, required: true, unique: true, uppercase: true, trim: true },
    vin: { type: String, required: true, uppercase: true, trim: true, index: true },
    marca: { type: String, required: true, trim: true },
    modelo: { type: String, required: true, trim: true },
    anio: { type: Number, required: true },
    color: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const Vehiculo = mongoose.model<IVehiculo>('Vehiculo', vehiculoSchema);
