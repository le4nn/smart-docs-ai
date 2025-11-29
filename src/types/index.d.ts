 /* eslint-disable */
import 'fastify';

declare module 'fastify' {
  interface FastifyRequest {
    user?: { id: string; email: string };
  }
}

declare module 'fastify-multer';
declare module 'mammoth';
declare module 'lru-cache';

declare global {
  namespace Express {
    namespace Multer {
      interface File {
        /** Field name specified in the form */
        fieldname: string;
        /** Name of the file on the user's computer */
        originalname: string;
        /** Encoding type of the file */
        encoding: string;
        /** Mime type of the file */
        mimetype: string;
        /** Size of the file in bytes */
        size: number;
        /** The folder to which the file has been saved (disk storage) */
        destination: string;
        /** The name of the file within the destination (disk storage) */
        filename: string;
        /** Location of the uploaded file (disk storage) */
        path: string;
        /** A Buffer of the entire file (memory storage) */
        buffer?: Buffer;
      }
    }
  }
}

export {};
