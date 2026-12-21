import { parseLegacy } from './parse.ts';
const P = parseLegacy();
for (const s of P.stmts)
  console.log(
    `${s.line}-${s.endLine}\t${s.kind}\t${s.names.join(',') || P.code.slice(s.node.getStart(), s.node.getStart() + 60).replace(/\n/g, ' ')}`,
  );
