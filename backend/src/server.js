import 'dotenv/config';
import { createApp } from './app.js';
import { initDb, waitForDb } from './db.js';

const PORT = Number(process.env.PORT) || 3000;

async function start() {
  try {
    await waitForDb();
    await initDb();
    const app = createApp();
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
