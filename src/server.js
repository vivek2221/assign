import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
let PORT=env.port || 10000
async function start() {
  await connectDB();
  console.log('Connected to MongoDB');

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
