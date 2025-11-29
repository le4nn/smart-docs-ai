 import { FastifyInstance, FastifyPluginOptions } from 'fastify';
 import authRoutes from '../modules/auth/routes.js';
 import documentRoutes from '../modules/documents/routes.js';
 import chatRoutes from '../modules/chat/routes.js';
 import tokensRoutes from '../modules/tokens/routes.js';

 export default async function routes(app: FastifyInstance, _opts: FastifyPluginOptions) {
   await app.register(authRoutes, { prefix: '/auth' });
   await app.register(documentRoutes, { prefix: '/documents' });
   await app.register(chatRoutes, { prefix: '/chat' });
   await app.register(tokensRoutes, { prefix: '/tokens' });
 }
