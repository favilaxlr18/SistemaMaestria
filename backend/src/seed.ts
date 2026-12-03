import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import { Usuario } from './models/Usuario.js';
import { Cliente } from './models/Cliente.js';
import { Vehiculo } from './models/Vehiculo.js';
import { Refaccion } from './models/Refaccion.js';
import { OrdenServicio } from './models/OrdenServicio.js';
import mongoose from 'mongoose';

async function seed() {
  await connectDB();

  await Promise.all([
    Usuario.deleteMany({}),
    Cliente.deleteMany({}),
    Vehiculo.deleteMany({}),
    Refaccion.deleteMany({}),
    OrdenServicio.deleteMany({}),
  ]);

  const hash = await bcrypt.hash('123456', 10);

  const [admin, recep, mec1, mec2] = await Usuario.create([
    {
      nombre: 'Miguel Favila',
      correo: 'admin@tallercontrol.mx',
      password: hash,
      rol: 'ADMIN',
      activo: true,
    },
    {
      nombre: 'Laura Méndez',
      correo: 'recepcion@tallercontrol.mx',
      password: hash,
      rol: 'RECEPCIONISTA',
      activo: true,
    },
    {
      nombre: 'Carlos Ramírez',
      correo: 'mecanico@tallercontrol.mx',
      password: hash,
      rol: 'MECANICO',
      especialidad: 'Motor y afinación',
      activo: true,
    },
    {
      nombre: 'Jorge Hernández',
      correo: 'jorge@tallercontrol.mx',
      password: hash,
      rol: 'MECANICO',
      especialidad: 'Frenos y suspensión',
      activo: true,
    },
  ]);

  const [c1, c2, c3] = await Cliente.create([
    { nombre: 'Roberto Gómez', telefono: '492-123-4567', correo: 'roberto.gomez@correo.com' },
    { nombre: 'Ana Patricia Ruiz', telefono: '492-987-6543', correo: 'ana.ruiz@correo.com' },
    { nombre: 'Luis Fernando Torres', telefono: '492-555-0192', correo: 'luis.torres@correo.com' },
  ]);

  const [v1, v2, v3] = await Vehiculo.create([
    {
      cliente: c1._id,
      placas: 'ZAC-482-A',
      vin: '3N1AB7AP5KY234567',
      marca: 'Nissan',
      modelo: 'Sentra',
      anio: 2021,
      color: 'Gris Oxford',
    },
    {
      cliente: c2._id,
      placas: 'ZAC-915-B',
      vin: '1HGCV1F30LA012345',
      marca: 'Honda',
      modelo: 'Accord',
      anio: 2020,
      color: 'Blanco Perla',
    },
    {
      cliente: c3._id,
      placas: 'ZAC-307-C',
      vin: '3VW2B7AJ9HM298765',
      marca: 'Volkswagen',
      modelo: 'Jetta',
      anio: 2019,
      color: 'Azul Marino',
    },
  ]);

  await Refaccion.create([
    { nombre: 'Filtro de aceite sintético', precio: 220 },
    { nombre: 'Aceite 5W-30 sintético (litro)', precio: 260 },
    { nombre: 'Juego de balatas delanteras', precio: 890 },
    { nombre: 'Bujías de iridio (juego de 4)', precio: 760 },
    { nombre: 'Filtro de aire de motor', precio: 280 },
    { nombre: 'Líquido de frenos DOT 4', precio: 195 },
  ]);

  await OrdenServicio.create([
    {
      folio: 'OS-2026-0001',
      vehiculo: v1._id,
      cliente: c1._id,
      recepcionista: recep._id,
      mecanico: mec1._id,
      fechaIngreso: new Date(Date.now() - 2 * 86400000),
      motivo: 'Afinación mayor y ruido en frenos delanteros',
      estadoFisico: 'Sin golpes visibles, rayón leve en fascia trasera',
      kmIngreso: 54200,
      combustible: '1/2',
      estado: 'TERMINADO',
      diagnosticos: [
        {
          descripcion: 'Balatas delanteras con desgaste al 85% y bujías vencidas.',
          observaciones: 'Se recomienda cambio de aceite y filtro.',
          fecha: new Date(Date.now() - 86400000),
          autor: mec1._id,
        },
      ],
      servicios: [
        { descripcion: 'Afinación mayor', costoManoObra: 950, fecha: new Date() },
        { descripcion: 'Cambio de balatas delanteras', costoManoObra: 450, fecha: new Date() },
      ],
      refacciones: [
        { nombre: 'Juego de balatas delanteras', cantidad: 1, precioUnitario: 890, subtotal: 890 },
        { nombre: 'Filtro de aceite sintético', cantidad: 1, precioUnitario: 220, subtotal: 220 },
        { nombre: 'Aceite 5W-30 sintético (litro)', cantidad: 4, precioUnitario: 260, subtotal: 1040 },
      ],
      bitacora: [
        { estadoNuevo: 'RECIBIDO', nota: 'Ingreso registrado', usuario: recep._id, fecha: new Date(Date.now() - 2 * 86400000) },
        { estadoAnterior: 'RECIBIDO', estadoNuevo: 'EN_DIAGNOSTICO', nota: 'Asignado a Carlos Ramírez', usuario: admin._id, fecha: new Date(Date.now() - 2 * 86400000) },
        { estadoAnterior: 'EN_DIAGNOSTICO', estadoNuevo: 'TERMINADO', nota: 'Pruebas de manejo completadas', usuario: mec1._id, fecha: new Date(Date.now() - 3600000) },
      ],
      totalManoObra: 1400,
      totalRefacciones: 2150,
      total: 3550,
    },
    {
      folio: 'OS-2026-0002',
      vehiculo: v2._id,
      cliente: c2._id,
      recepcionista: recep._id,
      mecanico: mec2._id,
      fechaIngreso: new Date(Date.now() - 86400000),
      motivo: 'Vibración en volante al frenar',
      estadoFisico: 'Buen estado general',
      kmIngreso: 68100,
      combustible: '3/4',
      estado: 'EN_REPARACION',
      diagnosticos: [
        {
          descripcion: 'Discos delanteros alabeados, requieren rectificado.',
          observaciones: '',
          fecha: new Date(),
          autor: mec2._id,
        },
      ],
      servicios: [{ descripcion: 'Rectificado de discos delanteros', costoManoObra: 600, fecha: new Date() }],
      refacciones: [],
      bitacora: [
        { estadoNuevo: 'RECIBIDO', nota: 'Ingreso registrado', usuario: recep._id, fecha: new Date(Date.now() - 86400000) },
        { estadoAnterior: 'RECIBIDO', estadoNuevo: 'EN_REPARACION', nota: 'En proceso de rectificado', usuario: mec2._id, fecha: new Date() },
      ],
      totalManoObra: 600,
      totalRefacciones: 0,
      total: 600,
    },
    {
      folio: 'OS-2026-0003',
      vehiculo: v3._id,
      cliente: c3._id,
      recepcionista: recep._id,
      mecanico: null,
      fechaIngreso: new Date(),
      motivo: 'Testigo de Check Engine encendido',
      estadoFisico: 'Pintura intacta, tapones completos',
      kmIngreso: 81450,
      combustible: '1/4',
      estado: 'RECIBIDO',
      diagnosticos: [],
      servicios: [],
      refacciones: [],
      bitacora: [
        { estadoNuevo: 'RECIBIDO', nota: 'Pendiente de asignación de mecánico', usuario: recep._id, fecha: new Date() },
      ],
      totalManoObra: 0,
      totalRefacciones: 0,
      total: 0,
    },
  ]);

  console.log('Seed completado correctamente.');
  console.log('Usuarios demo (contraseña: 123456):');
  console.log('  ADMIN:         admin@tallercontrol.mx');
  console.log('  RECEPCIONISTA: recepcion@tallercontrol.mx');
  console.log('  MECANICO:      mecanico@tallercontrol.mx');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
