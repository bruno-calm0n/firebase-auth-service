import { env } from './config/env.js';
import { firebaseAuth } from './infra/firebase/admin.js';
import { buildApp } from './app.js';

const app = buildApp({ auth: firebaseAuth });

const start = async () => {
  try {
    await app.listen({ host: env.HOST, port: env.PORT });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

const shutdown = async (signal: string) => {
  app.log.info({ signal }, 'Encerrando servidor');
  await app.close();
  process.exit(0);
};

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

if (process.env.NODE_ENV !== 'test') {
  start();
}