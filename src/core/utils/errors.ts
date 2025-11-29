export class CustomError extends Error {
  statusCode: number;
  code: string;
  details?: unknown;
  constructor(message: string, statusCode = 500, code = 'internal_error', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class BadRequestError extends CustomError {
  constructor(message = 'Bad request', details?: unknown) {
    super(message, 400, 'bad_request', details);
  }
}
export class UnauthorizedError extends CustomError {
  constructor(message = 'Unauthorized', details?: unknown) {
    super(message, 401, 'unauthorized', details);
  }
}
export class ForbiddenError extends CustomError {
  constructor(message = 'Forbidden', details?: unknown) {
    super(message, 403, 'forbidden', details);
  }
}
export class NotFoundError extends CustomError {
  constructor(message = 'Not found', details?: unknown) {
    super(message, 404, 'not_found', details);
  }
}
export class ValidationError extends CustomError {
  constructor(message = 'Validation error', details?: unknown) {
    super(message, 422, 'validation_error', details);
  }
}
export class ServiceError extends CustomError {
  constructor(message = 'Service unavailable', details?: unknown) {
    super(message, 503, 'service_unavailable', details);
  }
}
