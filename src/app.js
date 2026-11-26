import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { registerTicketEventHandlers } from './events/ticketHandlers.js';

registerTicketEventHandlers();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false, // relax CSP so the React app loads its own assets
    })
  );
  app.use(express.json({ limit: '1mb' }));

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // API routes
  app.use('/api', apiRoutes);

  // Serve the built React frontend
  const publicDir = path.join(__dirname, '..', 'public');
  app.use(express.static(publicDir));

  // All remaining routes → index.html (React client-side routing)
  app.get('*', (_req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  app.use(errorHandler);

  return app;
}
