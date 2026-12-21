/** Shared parsing for the Phase 2 legacy splitter: finds the top-level statements of
 *  the legacy <script>{ … }</script> block and resolves identifier references with the
 *  TypeScript checker (exact scope resolution, so shadowed names are never confused). */
import ts from 'typescript';
import { readFileSync } from 'node:fs';

export interface Stmt {
  idx: number;
  node: ts.Statement;
  line: number; // 1-based line in legacy/index.html where the statement starts
  endLine: number;
  start: number; // offset in `code` incl. leading comments
  end: number;
  names: string[]; // top-level names it declares
  kind: 'function' | 'const' | 'let' | 'class' | 'expr';
}

export function parseLegacy(file = 'legacy/index.html') {
  const html = readFileSync(file, 'utf8');
  const open = html.indexOf('<script>\n{\n');
  const close = html.lastIndexOf('\n}\n</script>');
  if (open < 0 || close < 0) throw new Error('script block not found');
  const bodyStart = open + '<script>\n{\n'.length;
  const code = html.slice(bodyStart, close + 1); // statements inside the { … } block
  const lineOffset = html.slice(0, bodyStart).split('\n').length - 1; // lines before code
  const fileName = '/legacy-script.js';
  const host = ts.createCompilerHost({ allowJs: true });
  const orig = host.getSourceFile;
  host.getSourceFile = (n, v, ...r) =>
    n === fileName
      ? ts.createSourceFile(n, code, v, true, ts.ScriptKind.JS)
      : orig.call(host, n, v, ...r);
  const program = ts.createProgram(
    [fileName],
    {
      allowJs: true,
      noEmit: true,
      target: ts.ScriptTarget.ES2022,
      lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
    },
    host,
  );
  const sf = program.getSourceFile(fileName)!;
  const checker = program.getTypeChecker();
  const lineOf = (pos: number) => sf.getLineAndCharacterOfPosition(pos).line + 1 + lineOffset;

  const stmts: Stmt[] = [];
  let prevEnd = 0;
  sf.statements.forEach((node, idx) => {
    let names: string[] = [];
    let kind: Stmt['kind'] = 'expr';
    if (ts.isFunctionDeclaration(node) && node.name) {
      names = [node.name.text];
      kind = 'function';
    } else if (ts.isClassDeclaration(node) && node.name) {
      names = [node.name.text];
      kind = 'class';
    } else if (ts.isVariableStatement(node)) {
      kind =
        node.declarationList.flags & ts.NodeFlags.Let
          ? 'let'
          : node.declarationList.flags & ts.NodeFlags.Const
            ? 'const'
            : 'let';
      for (const d of node.declarationList.declarations) {
        if (!ts.isIdentifier(d.name))
          throw new Error('destructuring at top level, line ' + lineOf(d.getStart()));
        names.push(d.name.text);
      }
    }
    // a statement "owns" its leading trivia (comments) back to the previous statement's end
    stmts.push({
      idx,
      node,
      line: lineOf(node.getStart()),
      endLine: lineOf(node.end),
      start: prevEnd,
      end: node.end,
      names,
      kind,
    });
    prevEnd = node.end;
  });
  const trailing = code.slice(prevEnd);

  // top-level symbols
  const topSym = new Map<ts.Symbol, string>();
  for (const s of stmts) {
    const decls: ts.Node[] = ts.isVariableStatement(s.node)
      ? [...s.node.declarationList.declarations]
      : [s.node];
    for (const d of decls) {
      const nm = (d as any).name as ts.Identifier | undefined;
      if (!nm) continue;
      const sym = checker.getSymbolAtLocation(nm);
      if (sym) topSym.set(sym, nm.text);
    }
  }

  /** References from a statement to top-level names. */
  function refs(s: Stmt) {
    const out: {
      name: string;
      id: ts.Identifier;
      write: boolean;
      eager: boolean;
      shorthand: boolean;
      isDecl: boolean;
    }[] = [];
    const visit = (n: ts.Node, inFn: boolean) => {
      if (ts.isIdentifier(n)) {
        const p = n.parent;
        let sym: ts.Symbol | undefined;
        let shorthand = false;
        if (ts.isShorthandPropertyAssignment(p) && p.name === n) {
          sym = checker.getShorthandAssignmentValueSymbol(p);
          shorthand = true;
        } else sym = checker.getSymbolAtLocation(n);
        if (sym && sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
        const name = sym && topSym.get(sym);
        if (name) {
          const isDecl = !!(
            p &&
            (p as any).name === n &&
            (ts.isVariableDeclaration(p) ||
              ts.isFunctionDeclaration(p) ||
              ts.isClassDeclaration(p)) &&
            p.parent &&
            (p === s.node || p.parent.parent === s.node)
          );
          let write = false;
          if (
            ts.isBinaryExpression(p) &&
            p.left === n &&
            p.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
            p.operatorToken.kind <= ts.SyntaxKind.LastAssignment
          )
            write = true;
          if (
            (ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) &&
            (p.operator === ts.SyntaxKind.PlusPlusToken ||
              p.operator === ts.SyntaxKind.MinusMinusToken)
          )
            write = true;
          out.push({ name, id: n, write, eager: !inFn, shorthand, isDecl });
        }
      }
      const fn =
        ts.isFunctionLike(n) && !ts.isFunctionDeclaration(n) ? true : ts.isFunctionDeclaration(n);
      ts.forEachChild(n, (c) => visit(c, inFn || (fn && c !== (n as any).name)));
    };
    visit(s.node, false);
    return out;
  }

  return { html, code, sf, checker, stmts, trailing, refs, lineOf };
}
