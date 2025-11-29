import { FastifyInstance } from 'fastify';
import multer from 'fastify-multer';
import path from 'node:path';
import { ensureDir } from '../../core/utils/fs.js';
import config from '../../core/config/default.js';
import authGuard from '../../middlewares/auth.js';
import { createDocumentAndQueue, getDocumentStatus } from './service.js';

const uploadDir = path.resolve(process.cwd(), 'uploads');

const storage = multer.diskStorage({
  destination: async function (_req, _file, cb) {
    await ensureDir(uploadDir);
    cb(null, uploadDir);
  },
  filename: function (_req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '';
    cb(null, `${unique}${ext}`);
  }
});

const allowed = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain'
]);

const upload = multer({
  storage,
  limits: { fileSize: config.MAX_UPLOAD_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowed.has(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported file type'));
  }
});

export default async function documentRoutes(app: FastifyInstance) {
  app.post('/upload', { preHandler: [authGuard, upload.single('file')] }, async (req, reply) => {
    const file = (req as any).file as Express.Multer.File;
    if (!file) return reply.status(400).send({ ok: false, error: { message: 'File is required' } });
    const res = await createDocumentAndQueue(req.user!.id, file);
    reply.send({ ok: true, id: res.id });
  });

  app.get('/:id/status', { preHandler: [authGuard] }, async (req, reply) => {
    const id = (req.params as any).id as string;
    const status = await getDocumentStatus(id, req.user!.id);
    if (!status) return reply.status(404).send({ ok: false, error: { message: 'Document not found' } });
    reply.send({ ok: true, ...status });
  });
}
