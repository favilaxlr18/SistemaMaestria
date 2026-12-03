import mongoose from 'mongoose';
import { env } from './env.js';
import { seedIfEmpty } from './autoSeed.js';

export async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    console.log(`MongoDB conectado: ${mongoose.connection.host}/${mongoose.connection.name}`);
    await seedIfEmpty();
  } catch {
    console.log('MongoDB local no disponible en 27017. Iniciando MongoDB integrado de desarrollo...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const memServer = await MongoMemoryServer.create({
        instance: { dbName: 'tallercontrol' },
      });
      await mongoose.connect(memServer.getUri());
      console.log(`MongoDB integrado activo: ${memServer.getUri()}`);
      await seedIfEmpty();
    } catch (memErr) {
      console.error('Error al iniciar MongoDB:', memErr);
      process.exit(1);
    }
  }
}
