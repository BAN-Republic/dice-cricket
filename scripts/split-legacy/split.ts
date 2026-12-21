/**
 * Phase 2 splitter: mechanically extracts legacy/index.html's script into ES modules.
 *
 *   node scripts/split-legacy/split.ts          # write src/** modules
 *   node scripts/split-legacy/split.ts --check  # analyse only
 *
 * Each top-level statement is copied VERBATIM (with its leading comments) into the module
 * that modules.ts assigns it to; anything unassigned goes to src/_rest.ts. The only code
 * changes are:
 *   1. `Math.random` → `rng` (from src/core/rng.ts), one-for-one, so parity seeding works;
 *   2. a top-level `let` that is reassigned from another module becomes a property of the
 *      shared `st` object in src/state.ts (ES imports are read-only bindings);
 *   3. `import { … }` / `export { … }` lines, generated from TypeScript scope analysis;
 *   4. statements listed in DROP are omitted (replaced elsewhere, e.g. the Claude boot).
 * It also simulates ES-module evaluation order and fails if any statement that runs at
 * load time would read a binding from a module that has not been evaluated yet (TDZ).
 */
import ts from 'typescript';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, relative, join } from 'node:path';
import { parseLegacy, type Stmt } from './parse.ts';
import { MODULES, DROP, REST } from './modules.ts';

const CHECK = process.argv.includes('--check');
const P = parseLegacy();
const { stmts, refs, code } = P;

// ---------- assign statements to modules ----------
const owner = new Map<Stmt, string>(); // stmt -> module path
const nameMod = new Map<string, string>(); // top-level name -> module
const dropped = new Set<Stmt>();
const claimed = new Map<string, string>();
for (const [mod, spec] of Object.entries(MODULES)) {
  for (const key of spec) {
    if (claimed.has(key)) throw new Error(`${key} assigned to both ${claimed.get(key)} and ${mod}`);
    claimed.set(key, mod);
  }
}
for (const s of stmts) {
  const key = s.names.length ? s.names[0] : `@${s.line}`;
  if (DROP.includes(key)) {
    dropped.add(s);
    continue;
  }
  const keys = s.names.length ? s.names : [key];
  const mods = new Set(keys.map((k) => claimed.get(k)).filter(Boolean));
  if (mods.size > 1) throw new Error(`statement at line ${s.line} (${keys}) split across modules`);
  const mod = [...mods][0] ?? REST;
  owner.set(s, mod);
  for (const n of s.names) nameMod.set(n, mod);
}
for (const k of claimed.keys()) {
  const found = stmts.some((s) => (s.names.length ? s.names.includes(k) : `@${s.line}` === k));
  if (!found) throw new Error(`modules.ts names ${k}, which is not a top-level statement`);
}

// ---------- analyse references ----------
type Ref = ReturnType<typeof refs>[number];
const R = new Map<Stmt, Ref[]>();
for (const s of stmts) if (!dropped.has(s)) R.set(s, refs(s));

// lets written from a module other than their own -> shared state
const letDecl = new Map<string, Stmt>();
for (const s of stmts) if (s.kind === 'let') for (const n of s.names) letDecl.set(n, s);
const stateVars = new Set<string>();
for (const [s, rs] of R)
  for (const r of rs) {
    if (!r.write || r.isDecl) continue;
    const d = letDecl.get(r.name);
    if (!d)
      throw new Error(`write to non-let top-level ${r.name} at line ${P.lineOf(r.id.getStart())}`);
    else if (owner.get(d) !== owner.get(s)) stateVars.add(r.name);
  }
// a let statement with any shared declarator moves entirely into state
for (const n of [...stateVars]) for (const m of letDecl.get(n)!.names) stateVars.add(m);
const stateStmts = new Set([...stateVars].map((n) => letDecl.get(n)!));

// ---------- emit ----------
const modOrder = [...Object.keys(MODULES), REST];
const out = new Map<string, string>();
const imports = new Map<string, Map<string, Set<string>>>(); // mod -> (from -> names)
const eagerNeeds: { mod: string; line: number; name: string; from: string }[] = [];
const addImp = (mod: string, from: string, name: string) => {
  if (!imports.has(mod)) imports.set(mod, new Map());
  const m = imports.get(mod)!;
  if (!m.has(from)) m.set(from, new Set());
  m.get(from)!.add(name);
};

// lazy = inside a function that is not invoked immediately at load time
function lazyMap(s: Stmt) {
  const lazy = new Set<ts.Node>();
  const DEFER = /^(addEventListener|setTimeout|setInterval|requestAnimationFrame|then|catch)$/;
  const walk = (n: ts.Node, isLazy: boolean) => {
    let l = isLazy;
    if (ts.isFunctionLike(n)) {
      const p = n.parent;
      const callArg = p && ts.isCallExpression(p) && p.arguments.includes(n as any);
      const deferred =
        callArg &&
        (() => {
          const c = (p as ts.CallExpression).expression;
          const nm = ts.isPropertyAccessExpression(c)
            ? c.name.text
            : ts.isIdentifier(c)
              ? c.text
              : '';
          return DEFER.test(nm);
        })();
      const iife =
        p && (ts.isParenthesizedExpression(p) || (ts.isCallExpression(p) && p.expression === n));
      if (ts.isFunctionDeclaration(n) || deferred || (!callArg && !iife)) l = true;
    }
    if (l) lazy.add(n);
    ts.forEachChild(n, (c) => walk(c, l));
  };
  walk(s.node, false);
  return lazy;
}

const counts = { random: 0 };
for (const mod of modOrder) {
  const parts: string[] = [];
  const lines: number[] = [];
  for (const s of stmts) {
    if (owner.get(s) !== mod || stateStmts.has(s)) continue;
    const rs = R.get(s)!;
    const lazy = lazyMap(s);
    const edits: { a: number; b: number; t: string }[] = [];
    // Math.random -> rng
    const vis = (n: ts.Node) => {
      if (
        ts.isPropertyAccessExpression(n) &&
        ts.isIdentifier(n.expression) &&
        n.expression.text === 'Math' &&
        n.name.text === 'random'
      ) {
        edits.push({ a: n.getStart(), b: n.end, t: 'rng' });
        counts.random++;
        addImp(mod, 'core/rng', 'rng');
      }
      ts.forEachChild(n, vis);
    };
    vis(s.node);
    for (const r of rs) {
      if (r.isDecl) continue;
      const from = nameMod.get(r.name);
      if (stateVars.has(r.name)) {
        edits.push({
          a: r.id.getStart(),
          b: r.id.end,
          t: r.shorthand ? `${r.name}: st.${r.name}` : `st.${r.name}`,
        });
        addImp(mod, 'state', 'st');
        if (!lazy.has(r.id))
          eagerNeeds.push({ mod, line: P.lineOf(r.id.getStart()), name: 'st', from: 'state' });
        continue;
      }
      if (!from)
        throw new Error(
          `${r.name} (line ${P.lineOf(r.id.getStart())}) refers to a dropped statement`,
        );
      if (from !== mod) {
        addImp(mod, from, r.name);
        if (!lazy.has(r.id))
          eagerNeeds.push({ mod, line: P.lineOf(r.id.getStart()), name: r.name, from });
      }
    }
    edits.sort((x, y) => y.a - x.a);
    let txt = code.slice(s.start, s.end);
    for (const e of edits) txt = txt.slice(0, e.a - s.start) + e.t + txt.slice(e.b - s.start);
    if (!parts.length) txt = txt.replace(/^\s*\n/, '');
    else if (!txt.startsWith('\n')) txt = '\n' + txt;
    parts.push(txt);
    lines.push(s.line);
  }
  out.set(mod, parts.join(''));
  (out as any)[mod + ':lines'] = lines;
}

// state.ts: shared lets become properties of `st`
if (stateStmts.size) {
  const props: string[] = [];
  for (const s of stmts)
    if (stateStmts.has(s)) {
      for (const d of (s.node as ts.VariableStatement).declarationList.declarations) {
        const init = d.initializer ? d.initializer.getText() : 'undefined';
        const rs = R.get(s)!.filter((r) => !r.isDecl);
        if (rs.length)
          throw new Error(
            `state initializer for ${(d.name as ts.Identifier).text} references ${rs.map((r) => r.name)}`,
          );
        props.push(`  ${(d.name as ts.Identifier).text}: ${init}, // legacy line ${s.line}`);
      }
    }
  const prev = out.get('state') ?? '';
  out.set(
    'state',
    `/** Shared mutable state that several modules reassign (legacy top-level \`let\`s). */\nexport const st: any = {\n${props.join('\n')}\n};\n` +
      (prev ? '\n' + prev : ''),
  );
  if (!MODULES['state']) throw new Error('state vars exist but modules.ts has no "state" module');
}

// ---------- evaluation-order check (TDZ) ----------
const relImport = (from: string, to: string) => {
  let p = relative(dirname(from), to);
  if (!p.startsWith('.')) p = './' + p;
  return p;
};
const graph = new Map<string, string[]>();
for (const mod of modOrder) {
  const m = imports.get(mod);
  graph.set(
    mod,
    m
      ? [...m.keys()]
          .filter((k) => k !== 'core/rng')
          .sort((a, b) => modOrder.indexOf(a) - modOrder.indexOf(b))
      : [],
  );
}
const evalOrder: string[] = [];
const seen = new Set<string>();
const visit = (m: string) => {
  if (seen.has(m)) return;
  seen.add(m);
  for (const d of graph.get(m) ?? []) visit(d);
  evalOrder.push(m);
};
for (const m of modOrder) visit(m); // main.ts imports every module in modOrder
const pos = (m: string) => evalOrder.indexOf(m);
const tdz = eagerNeeds.filter((e) => pos(e.from) > pos(e.mod));
const eagerList = [...new Set(eagerNeeds.map((e) => `${e.mod} ← ${e.from}.${e.name}`))];

// names the legacy script uses that resolve to nothing (pre-existing legacy bugs)
const unresolved: string[] = [];
const libGlobals = (n: ts.Identifier) => !!P.checker.getSymbolAtLocation(n);
const scan = (n: ts.Node) => {
  if (ts.isIdentifier(n)) {
    const p = n.parent;
    const isName =
      (ts.isPropertyAccessExpression(p) && p.name === n) ||
      (ts.isPropertyAssignment(p) && p.name === n) ||
      (ts.isMethodDeclaration(p) && p.name === n) ||
      ts.isLabeledStatement(p) ||
      ts.isBreakOrContinueStatement(p) ||
      (ts.isShorthandPropertyAssignment(p) && !!P.checker.getShorthandAssignmentValueSymbol(p));
    if (!isName && !libGlobals(n) && n.text !== 'undefined') {
      const st = stmts.find((x) => n.pos >= x.start && n.end <= x.end);
      unresolved.push(
        `${n.text} (line ${P.lineOf(n.getStart())}${st?.names[0] ? ', in ' + st.names[0] : ''})`,
      );
    }
  }
  ts.forEachChild(n, scan);
};
scan(P.sf);
console.log(
  `unresolved names in legacy (would throw if reached): ${unresolved.length ? unresolved.join(', ') : 'none'}`,
);
console.log(
  `statements: ${stmts.length}, dropped: ${dropped.size}, shared lets → st: ${[...stateVars].join(', ') || 'none'}`,
);
console.log(`Math.random → rng: ${counts.random}`);
console.log(
  `load-time cross-module reads: ${eagerList.length ? '\n  ' + eagerList.join('\n  ') : 'none'}`,
);
for (const m of modOrder) {
  const lines = (out as any)[m + ':lines'] as number[];
  if (lines.length) console.log(`  ${m.padEnd(28)} ${String(lines.length).padStart(3)} stmts`);
}
if (tdz.length) {
  console.error('\nTDZ: these load-time reads would run before their module is evaluated:');
  for (const e of tdz) console.error(`  ${e.mod} line ${e.line} reads ${e.name} from ${e.from}`);
  process.exit(1);
}
if (CHECK) process.exit(0);

// ---------- write files ----------
for (const mod of modOrder) {
  const file = join('src', mod + '.ts');
  const body = out.get(mod)!;
  const lines = (out as any)[mod + ':lines'] as number[];
  if (!body && mod !== 'state') {
    if (existsSync(file)) rmSync(file);
    continue;
  }
  const imp = imports.get(mod);
  const head = [
    `/* eslint-disable -- untyped legacy code, copied verbatim; Phase 6 removes this */`,
    `// @ts-nocheck — untyped legacy code, copied verbatim; Phase 6.1 removes this and adds types.`,
    `/* Extracted from legacy/index.html by scripts/split-legacy (Phase 2): statements copied verbatim;`,
    ` * only Math.random→rng, shared lets→st.*, and import/export lines were added.`,
    lines.length ? ` * Legacy lines: ${lines.join(', ')} */` : ' */',
  ];
  const impLines = imp
    ? [...imp.entries()]
        .sort(
          (a, b) =>
            (a[0] === 'core/rng' ? -1 : modOrder.indexOf(a[0])) -
            (b[0] === 'core/rng' ? -1 : modOrder.indexOf(b[0])),
        )
        .map(
          ([from, ns]) => `import { ${[...ns].sort().join(', ')} } from '${relImport(mod, from)}';`,
        )
    : [];
  const names = stmts
    .filter((s) => owner.get(s) === mod && !stateStmts.has(s))
    .flatMap((s) => s.names);
  const exp = names.length ? `\nexport { ${names.join(', ')} };\n` : '\n';
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, [...head, ...impLines, '', body.replace(/\s+$/, ''), exp].join('\n'));
}
// entry: styles (unchanged) + every module in order, then boot
const entryImports = modOrder.filter((m) => out.get(m)).map((m) => `import './${m}';`);
writeFileSync(
  'src/modules.gen.ts',
  `/* Generated by scripts/split-legacy — imports every extracted module in order, then boots.\n * Boot = legacy start(): plain render() (the window.claude.hot snapshot/restore is dropped). */\n` +
    `${entryImports.join('\n')}\nimport { render } from './${nameMod.get('render')}';\n\nrender();\n`,
);
console.log('\nwritten.');
