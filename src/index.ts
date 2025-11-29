import Fastify from 'fastify';
import cors from '@fastify/cors';
import config from './core/config/default.js';
import logger from './core/utils/logger.js';
import { connectMongo } from './core/db/mongo.js';
import routes from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';

async function bootstrap() {
  const app = Fastify({ logger });
  await app.register(cors, { origin: true });

  app.setErrorHandler(errorHandler);

  app.get('/health', async () => ({ status: 'ok' }));

  await connectMongo();

  await app.register(routes, { prefix: '/api' });

  try {
    await app.listen({ port: config.PORT, host: '0.0.0.0' });
    logger.info(`Server listening on port ${config.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

bootstrap();
