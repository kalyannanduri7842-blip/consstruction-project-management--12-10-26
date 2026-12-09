import http from 'http';
import { createApp } from './app';
import { connectDatabase, getDbMode } from './config/database';
import { env } from './config/env';
import { seedBuildcoreData } from './scripts/seedData';
import { attachSocketServer } from './sockets/socketManager';

async function bootstrap() {
  await connectDatabase();
  await seedBuildcoreData();

  const app = createApp();
  const server = http.createServer(app);
  attachSocketServer(server);

  server.listen(env.port, () => {
    console.log(`[BUILDCORE Backend] Running at http://localhost:${env.port} | DB=${getDbMode()} | Swagger=/api-docs`);
  });
}

bootstrap().catch((err) => {
  console.error('[BUILDCORE Backend] Fatal startup error:', err);
  process.exit(1);
});
