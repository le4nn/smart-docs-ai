import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { registerUser, loginUser } from './service.js';

export default async function authRoutes(app: FastifyInstance) {
  app.post('/register', {
    schema: { body: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } }, required: ['email', 'password'] } }
  }, async (req, reply) => {
    const body = z.object({ email: z.string().email(), password: z.string().min(6) }).parse(req.body);
    const res = await registerUser(body.email, body.password);
    reply.send({ ok: true, ...res });
  });

  app.post('/login', {
    schema: { body: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } }, required: ['email', 'password'] } }
  }, async (req, reply) => {
    const body = z.object({ email: z.string().email(), password: z.string().min(6) }).parse(req.body);
    const res = await loginUser(body.email, body.password);
    reply.send({ ok: true, ...res });
  });
}
