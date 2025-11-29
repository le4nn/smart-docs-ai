import { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { CustomError } from '../core/utils/errors.js';
import logger from '../core/utils/logger.js';

export function errorHandler(
  error: FastifyError | CustomError,
  _request: FastifyRequest,
  reply: FastifyReply
) {
  const isCustom = error instanceof CustomError;
  const status = isCustom ? (error as CustomError).statusCode : (error.statusCode || 500);
  const code = isCustom ? (error as CustomError).code : (error.code || 'internal_error');

  logger.error({ err: error }, 'Request error');
  reply.status(status).send({
    ok: false,
    error: {
      message: error.message,
      code,
      details: isCustom ? (error as CustomError).details : undefined
    }
  });
}
