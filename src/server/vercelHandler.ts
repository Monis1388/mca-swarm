import type { IncomingMessage, ServerResponse } from 'http';
import app from './app';
import { connectToDatabase } from './mongoose';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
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

  await new Promise<void>((resolve) => {
    const done = () => {
      res.removeListener('finish', done);
      res.removeListener('close', done);
      res.removeListener('error', done);
      resolve();
    };

    res.once('finish', done);
    res.once('close', done);
    res.once('error', done);
    app(req, res);
  });
}
