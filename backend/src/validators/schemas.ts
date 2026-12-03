import { z } from 'zod';

export const loginSchema = z.object({
  correo: z.string().email('Correo electrónico inválido'),
  password: z.string().min(4, 'La contraseña es requerida'),
});

export const createUsuarioSchema = z.object({
  nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  correo: z.string().email('Correo electrónico inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  rol: z.enum(['ADMIN', 'RECEPCIONISTA', 'MECANICO']),
  especialidad: z.string().optional().default(''),
});

export const updateUsuarioSchema = z.object({
  nombre: z.string().min(2).optional(),
  correo: z.string().email().optional(),
  password: z.string().min(6).optional(),
  rol: z.enum(['ADMIN', 'RECEPCIONISTA', 'MECANICO']).optional(),
  especialidad: z.string().optional(),
  activo: z.boolean().optional(),
});

export const createClienteSchema = z.object({
  nombre: z.string().min(2, 'Nombre requerido'),
  telefono: z.string().min(7, 'Teléfono inválido'),
  correo: z.string().email('Correo inválido'),
});

export const updateClienteSchema = createClienteSchema.partial();

export const createVehiculoSchema = z.object({
  cliente: z.string().min(1, 'Cliente requerido'),
  placas: z.string().min(4, 'Placas requeridas').max(15),
  vin: z.string().min(6, 'VIN requerido').max(20),
  marca: z.string().min(2, 'Marca requerida'),
  modelo: z.string().min(1, 'Modelo requerido'),
  anio: z.coerce.number().int().min(1950).max(2030),
  color: z.string().min(2, 'Color requerido'),
});

export const createOrdenSchema = z.object({
  vehiculo: z.string().min(1, 'Vehículo requerido'),
  motivo: z.string().min(4, 'Motivo de ingreso requerido'),
  estadoFisico: z.string().min(3, 'Estado físico requerido'),
  kmIngreso: z.coerce.number().int().min(0, 'Kilometraje inválido'),
  combustible: z.enum(['Vacío', '1/4', '1/2', '3/4', 'Lleno']),
});

export const asignarMecanicoSchema = z.object({
  mecanicoId: z.string().min(1, 'Mecánico requerido'),
});

export const addDiagnosticoSchema = z.object({
  descripcion: z.string().min(4, 'Descripción del diagnóstico requerida'),
  observaciones: z.string().optional().default(''),
});

export const addServicioSchema = z.object({
  descripcion: z.string().min(3, 'Descripción del servicio requerida'),
  costoManoObra: z.coerce.number().min(0, 'El costo debe ser mayor o igual a 0'),
});

export const addRefaccionOrdenSchema = z.object({
  refaccionId: z.string().optional(),
  nombre: z.string().min(2, 'Nombre de refacción requerido'),
  cantidad: z.coerce.number().int().min(1, 'Cantidad mínima 1'),
  precioUnitario: z.coerce.number().min(0, 'Precio unitario inválido'),
});

export const cambiarEstadoSchema = z.object({
  estado: z.enum(['RECIBIDO', 'EN_DIAGNOSTICO', 'EN_REPARACION', 'TERMINADO', 'ENTREGADO']),
  nota: z.string().optional().default(''),
});

export const registrarEntregaPagoSchema = z.object({
  metodo: z.enum(['EFECTIVO', 'TARJETA', 'TRANSFERENCIA']),
  monto: z.coerce.number().min(0, 'Monto inválido'),
});

export const reporteQuerySchema = z.object({
  desde: z.string().min(8, 'Fecha inicial requerida'),
  hasta: z.string().min(8, 'Fecha final requerida'),
});
