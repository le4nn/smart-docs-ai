import { FastifyInstance } from 'fastify';
import authGuard from '../../middlewares/auth.js';
import { collection } from '../../core/db/mongo.js';

export default async function tokensRoutes(app: FastifyInstance) {
  app.get('/usage', { preHandler: [authGuard] }, async (req, reply) => {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const cur = collection('tokens_usage').aggregate([
      { $match: { userId: req.user!.id, createdAt: { $gte: since } } },
      { $group: { _id: '$model', input: { $sum: '$inputTokens' }, output: { $sum: '$outputTokens' }, cost: { $sum: '$cost' } } },
      { $project: { model: '$_id', _id: 0, input: 1, output: 1, cost: 1 } }
    ]);
    const rows = await cur.toArray();
    reply.send({ ok: true, usage: rows });
  });
}
