const fs = require('fs');
const code = fs.readFileSync('server.ts', 'utf8');
const routes = code.match(/app\.(get|post|put|delete|all)\(['"`](.*?)['"`]/g);
console.log(routes ? routes.join('\n') : 'No routes found');
