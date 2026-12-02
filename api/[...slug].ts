import type { IncomingMessage, ServerResponse } from 'http';
import app from '../src/server/app';
import { connectToDatabase } from '../src/server/mongoose';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await connectToDatabase();
  } catch (err: any) {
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

  return app(req as any, res as any);
}
