import mongoose, { Schema, Document, Types } from 'mongoose';

export type EstadoOrden =
  | 'RECIBIDO'
  | 'EN_DIAGNOSTICO'
  | 'EN_REPARACION'
  | 'TERMINADO'
  | 'ENTREGADO';

export type MetodoPago = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';

export interface IDiagnosticoItem {
  _id?: Types.ObjectId;
  descripcion: string;
  observaciones?: string;
  fecha: Date;
  autor: Types.ObjectId;
}

export interface IServicioItem {
  _id?: Types.ObjectId;
  descripcion: string;
  costoManoObra: number;
  fecha: Date;
}

export interface IDetalleRefaccionItem {
  _id?: Types.ObjectId;
  refaccion?: Types.ObjectId;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface IBitacoraItem {
  _id?: Types.ObjectId;
  estadoAnterior?: EstadoOrden;
  estadoNuevo: EstadoOrden;
  nota: string;
  usuario: Types.ObjectId;
  fecha: Date;
}

export interface IPagoInfo {
  monto: number;
  metodo: MetodoPago;
  fecha: Date;
  registradoPor: Types.ObjectId;
}

export interface IOrdenServicio extends Document {
  folio: string;
  vehiculo: Types.ObjectId;
  cliente: Types.ObjectId;
  recepcionista: Types.ObjectId;
  mecanico?: Types.ObjectId | null;
  fechaIngreso: Date;
  motivo: string;
  estadoFisico: string;
  kmIngreso: number;
  combustible: string;
  estado: EstadoOrden;
  diagnosticos: IDiagnosticoItem[];
  servicios: IServicioItem[];
  refacciones: IDetalleRefaccionItem[];
  bitacora: IBitacoraItem[];
  totalManoObra: number;
  totalRefacciones: number;
  total: number;
  pago?: IPagoInfo;
  fechaEntrega?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ordenServicioSchema = new Schema<IOrdenServicio>(
  {
    folio: { type: String, required: true, unique: true, trim: true },
    vehiculo: { type: Schema.Types.ObjectId, ref: 'Vehiculo', required: true, index: true },
    cliente: { type: Schema.Types.ObjectId, ref: 'Cliente', required: true, index: true },
    recepcionista: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
    mecanico: { type: Schema.Types.ObjectId, ref: 'Usuario', default: null, index: true },
    fechaIngreso: { type: Date, default: Date.now },
    motivo: { type: String, required: true, trim: true },
    estadoFisico: { type: String, required: true, trim: true },
    kmIngreso: { type: Number, required: true, min: 0 },
    combustible: { type: String, required: true, trim: true },
    estado: {
      type: String,
      enum: ['RECIBIDO', 'EN_DIAGNOSTICO', 'EN_REPARACION', 'TERMINADO', 'ENTREGADO'],
      default: 'RECIBIDO',
      index: true,
    },
    diagnosticos: [
      {
        descripcion: { type: String, required: true, trim: true },
        observaciones: { type: String, trim: true, default: '' },
        fecha: { type: Date, default: Date.now },
        autor: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
      },
    ],
    servicios: [
      {
        descripcion: { type: String, required: true, trim: true },
        costoManoObra: { type: Number, required: true, min: 0 },
        fecha: { type: Date, default: Date.now },
      },
    ],
    refacciones: [
      {
        refaccion: { type: Schema.Types.ObjectId, ref: 'Refaccion' },
        nombre: { type: String, required: true, trim: true },
        cantidad: { type: Number, required: true, min: 1 },
        precioUnitario: { type: Number, required: true, min: 0 },
        subtotal: { type: Number, required: true, min: 0 },
      },
    ],
    bitacora: [
      {
        estadoAnterior: { type: String },
        estadoNuevo: { type: String, required: true },
        nota: { type: String, required: true, trim: true },
        usuario: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true },
        fecha: { type: Date, default: Date.now },
      },
    ],
    totalManoObra: { type: Number, default: 0 },
    totalRefacciones: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    pago: {
      monto: { type: Number, min: 0 },
      metodo: { type: String, enum: ['EFECTIVO', 'TARJETA', 'TRANSFERENCIA'] },
      fecha: { type: Date },
      registradoPor: { type: Schema.Types.ObjectId, ref: 'Usuario' },
    },
    fechaEntrega: { type: Date },
  },
  { timestamps: true }
);

export const OrdenServicio = mongoose.model<IOrdenServicio>('OrdenServicio', ordenServicioSchema);
