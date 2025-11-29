 import pino from 'pino';
 import config from '../config/default.js';

 const level = config.NODE_ENV === 'development' ? 'debug' : 'info';

 export const createLogger = (name?: string) =>
   pino({
     name: name || 'smart-docs-ai',
     level,
     transport: config.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined
   });

 const logger = createLogger();
 export default logger;
