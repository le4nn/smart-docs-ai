import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import authGuard from '../../middlewares/auth.js';
import { queryChat } from './service.js';
import { collection } from '../../core/db/mongo.js';

export default async function chatRoutes(app: FastifyInstance) {
  app.post('/query', { preHandler: [authGuard] }, async (req, reply) => {
    const body = z.object({ question: z.string().min(1), topK: z.number().int().min(1).max(10).optional(), sessionId: z.string().optional() }).parse(req.body);
    const sessionId = body.sessionId ?? 'default';
    const rows = await collection('chats')
      .find({ userId: req.user!.id, sessionId })
      .sort({ createdAt: -1 })
      .limit(8)
      .toArray();
    const history = rows
      .flatMap(r => [{ role: 'user' as const, content: r.question }, { role: 'assistant' as const, content: r.answer }])
      .slice(-8);
    const res = await queryChat({ userId: req.user!.id, question: body.question, topK: body.topK, sessionId, history });
    reply.send({ ok: true, ...res });
  });
}
