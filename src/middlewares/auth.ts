 import { FastifyReply, FastifyRequest } from 'fastify';
 import jwt from 'jsonwebtoken';
 import config from '../core/config/default.js';
 import { UnauthorizedError } from '../core/utils/errors.js';

 export async function authGuard(request: FastifyRequest, reply: FastifyReply) {
   const auth = request.headers['authorization'];
   if (!auth || !auth.startsWith('Bearer ')) {
     throw new UnauthorizedError('Missing or invalid authorization header');
   }
   const token = auth.substring('Bearer '.length);
   try {
     const payload = jwt.verify(token, config.JWT_SECRET) as any;
     request.user = { id: String(payload.sub), email: payload.email };
   } catch (e) {
     throw new UnauthorizedError('Invalid token');
   }
 }

 export default authGuard;
