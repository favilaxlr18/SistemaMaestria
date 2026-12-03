import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  addDiagnosticoSchema,
  addRefaccionOrdenSchema,
  addServicioSchema,
  asignarMecanicoSchema,
  cambiarEstadoSchema,
  createClienteSchema,
  createOrdenSchema,
  createUsuarioSchema,
  createVehiculoSchema,
  loginSchema,
  registrarEntregaPagoSchema,
  reporteQuerySchema,
  updateClienteSchema,
  updateUsuarioSchema,
} from '../validators/schemas.js';
import * as authCtrl from '../controllers/authController.js';
import * as usuarioCtrl from '../controllers/usuarioController.js';
import * as clienteCtrl from '../controllers/clienteController.js';
import * as vehiculoCtrl from '../controllers/vehiculoController.js';
import * as ordenCtrl from '../controllers/ordenController.js';
import * as reporteCtrl from '../controllers/reporteController.js';

const router = Router();

// CU-01 Autenticación
router.post('/auth/login', validate(loginSchema), authCtrl.login);
router.get('/auth/me', authenticate, authCtrl.me);

// Dashboard
router.get('/dashboard', authenticate, reporteCtrl.getDashboardStats);

// CU-10 Usuarios y mecánicos
router.get('/usuarios', authenticate, authorize('ADMIN'), usuarioCtrl.listUsuarios);
router.get(
  '/usuarios/mecanicos',
  authenticate,
  authorize('ADMIN', 'RECEPCIONISTA'),
  usuarioCtrl.listMecanicosConCarga
);
router.post(
  '/usuarios',
  authenticate,
  authorize('ADMIN'),
  validate(createUsuarioSchema),
  usuarioCtrl.createUsuario
);
router.patch(
  '/usuarios/:id',
  authenticate,
  authorize('ADMIN'),
  validate(updateUsuarioSchema),
  usuarioCtrl.updateUsuario
);

// CU-02 Clientes y vehículos
router.get(
  '/clientes',
  authenticate,
  authorize('ADMIN', 'RECEPCIONISTA'),
  clienteCtrl.listClientes
);
router.post(
  '/clientes',
  authenticate,
  authorize('ADMIN', 'RECEPCIONISTA'),
  validate(createClienteSchema),
  clienteCtrl.createCliente
);
router.patch(
  '/clientes/:id',
  authenticate,
  authorize('ADMIN', 'RECEPCIONISTA'),
  validate(updateClienteSchema),
  clienteCtrl.updateCliente
);

router.get('/vehiculos', authenticate, vehiculoCtrl.listVehiculos);
router.post(
  '/vehiculos',
  authenticate,
  authorize('ADMIN', 'RECEPCIONISTA'),
  validate(createVehiculoSchema),
  vehiculoCtrl.createVehiculo
);

// CU-08 Historial del vehículo
router.get('/vehiculos/historial', authenticate, vehiculoCtrl.getHistorialVehiculo);

// Catálogo de refacciones
router.get('/refacciones', authenticate, ordenCtrl.listCatalogoRefacciones);

// CU-03, CU-04, CU-05, CU-06, CU-07 Órdenes de servicio
router.get('/ordenes', authenticate, ordenCtrl.listOrdenes);
router.get('/ordenes/:id', authenticate, ordenCtrl.getOrdenById);
router.post(
  '/ordenes',
  authenticate,
  authorize('ADMIN', 'RECEPCIONISTA'),
  validate(createOrdenSchema),
  ordenCtrl.createOrdenHandler
);
router.patch(
  '/ordenes/:id/asignar',
  authenticate,
  authorize('ADMIN'),
  validate(asignarMecanicoSchema),
  ordenCtrl.asignarMecanicoHandler
);
router.post(
  '/ordenes/:id/diagnosticos',
  authenticate,
  authorize('ADMIN', 'MECANICO'),
  validate(addDiagnosticoSchema),
  ordenCtrl.addDiagnosticoHandler
);
router.post(
  '/ordenes/:id/servicios',
  authenticate,
  authorize('ADMIN', 'MECANICO'),
  validate(addServicioSchema),
  ordenCtrl.addServicioHandler
);
router.post(
  '/ordenes/:id/refacciones',
  authenticate,
  authorize('ADMIN', 'MECANICO'),
  validate(addRefaccionOrdenSchema),
  ordenCtrl.addRefaccionHandler
);
router.patch(
  '/ordenes/:id/estado',
  authenticate,
  authorize('ADMIN', 'MECANICO'),
  validate(cambiarEstadoSchema),
  ordenCtrl.cambiarEstadoHandler
);
router.post(
  '/ordenes/:id/entrega',
  authenticate,
  authorize('ADMIN', 'RECEPCIONISTA'),
  validate(registrarEntregaPagoSchema),
  ordenCtrl.entregarOrdenHandler
);

// CU-09 Reportes
router.get(
  '/reportes',
  authenticate,
  authorize('ADMIN'),
  validate(reporteQuerySchema, 'query'),
  reporteCtrl.generarReporte
);

export default router;
