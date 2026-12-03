import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const server = require('./_server.cjs');

export default server.default || server;
