import type { IncomingMessage, ServerResponse } from 'http';
import app from './app';
import { connectToDatabase } from './mongoose';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await connectToDatabase();
  } catch (err: unknown) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        success: false,
        message: 'Unable to connect to database.'
      })
    );
    return;
  }

  return app(req, res);
}
