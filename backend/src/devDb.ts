import { MongoMemoryServer } from 'mongodb-memory-server';

// Levanta un MongoDB local en 127.0.0.1:27017 para desarrollo (sin instalación de MongoDB).
// Los datos se pierden al cerrar; usa `npm run seed` para volver a cargarlos.
const PORT = Number(process.env.MONGO_DEV_PORT || 27017);

async function main() {
  const server = await MongoMemoryServer.create({
    instance: {
      port: PORT,
      ip: '127.0.0.1',
      dbName: 'tallercontrol',
    },
  });

  console.log(`MongoDB de desarrollo activo en ${server.getUri()}`);
  console.log('Deja esta terminal abierta mientras uses el backend. Ctrl+C para detener.');

  const shutdown = async () => {
    await server.stop();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('No se pudo iniciar MongoDB de desarrollo:', err);
  process.exit(1);
});
