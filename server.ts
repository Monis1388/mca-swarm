import express from 'express';
import path from 'path';
import { createApp } from './src/server/app';
import { connectToDatabase } from './src/server/mongoose';

async function startServer() {
  const app = createApp();
  const PORT = process.env.PORT || 3000;

  if (process.env.NODE_ENV !== 'production') {
    app.get('/', (req, res) => {
      res.send(`
        <html>
          <body style="font-family: sans-serif; text-align: center; padding-top: 50px;">
            <h2>Backend API is running on Port 3000! 🚀</h2>
            <p>The frontend has been decoupled and is now running on <b>Port 5173</b>.</p>
            <a href="http://localhost:5173" style="padding: 10px 20px; background: #4f46e5; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Go to Frontend (Port 5173)</a>
          </body>
        </html>
      `);
    });
  }

  // Standalone production static serving (skipped on Vercel where CDN serves dist/)
  if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`SARWMS Backend Server running on http://0.0.0.0:${PORT}`);
  });

  // Warm MongoDB connection without delaying HTTP port binding for Vite dev proxy
  connectToDatabase().catch((err: unknown) => {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Initial MongoDB connection attempt failed:', msg);
  });
}

startServer();
