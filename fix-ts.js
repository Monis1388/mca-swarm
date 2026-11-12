import fs from 'fs';

let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(
  /if \(asgDoc\) assignment = asgDoc\.toObject\(\);/g,
  'if (asgDoc) assignment = asgDoc.toObject() as unknown as Assignment;'
);

content = content.replace(
  /const parsedAssignments = dbAssignments\.map\(a => a\.toObject\(\)\);/g,
  'const parsedAssignments = dbAssignments.map(a => a.toObject() as unknown as Assignment);'
);

fs.writeFileSync('server.ts', content, 'utf8');
console.log('Fixed TS errors.');
