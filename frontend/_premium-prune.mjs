import fs from 'fs';
import path from 'path';
const cwd = process.cwd();
const srcRoot = path.join(cwd, 'src');
function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files = files.concat(walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
  }
  return files;
}
const allFiles = walk(srcRoot);
const fileSet = new Set(allFiles.map(f => path.normalize(f)));
const extOrder = ['.ts', '.tsx'];
function resolveImport(importer, spec) {
  if (!spec) return null;
  if (spec.startsWith('@/')) {
    const abs = path.join(srcRoot, spec.slice(2));
    const candidates = [abs, abs + '.ts', abs + '.tsx', path.join(abs, 'index.ts'), path.join(abs, 'index.tsx')];
    for (const c of candidates) if (fileSet.has(path.normalize(c))) return path.normalize(c);
    return null;
  }
  if (spec.startsWith('./') || spec.startsWith('../')) {
    const abs = path.join(path.dirname(importer), spec);
    const candidates = [abs, abs + '.ts', abs + '.tsx', path.join(abs, 'index.ts'), path.join(abs, 'index.tsx')];
    for (const c of candidates) if (fileSet.has(path.normalize(c))) return path.normalize(c);
    return null;
  }
  return null;
}
const importRegex = /(?:import\s+(?:[^'\"]+\s+from\s+)?|export\s+(?:\*\s+from\s+|\{[^}]*\}\s+from\s+)?|require\()\s*['\"]([^'\"]+)['\"]/g;
const graph = new Map();
for (const file of allFiles) {
  const imports = new Set();
  const content = fs.readFileSync(file, 'utf8');
  let m;
  while ((m = importRegex.exec(content)) !== null) {
    const target = resolveImport(file, m[1]);
    if (target) imports.add(target);
  }
  graph.set(path.normalize(file), Array.from(imports));
}
const roots = [
  path.join(srcRoot, 'main.tsx'),
  path.join(srcRoot, 'App.tsx'),
  path.join(srcRoot, 'routes', 'appRoutes.tsx'),
].map(p => path.normalize(p));
const reachable = new Set();
const stack = [];
for (const root of roots) {
  if (fileSet.has(root)) {
    reachable.add(root);
    stack.push(root);
  }
}
while (stack.length) {
  const file = stack.pop();
  for (const dep of graph.get(file) || []) {
    if (!reachable.has(dep)) {
      reachable.add(dep);
      stack.push(dep);
    }
  }
}
const premiumsRoot = path.normalize(path.join(srcRoot, 'features', 'premiums'));
const premiumsFiles = allFiles.filter(file => path.normalize(file).startsWith(premiumsRoot));
const unreachable = premiumsFiles.filter(file => !reachable.has(path.normalize(file))).sort();
const report = [];
for (const file of unreachable) {
  const relPath = path.relative(cwd, file);
  const content = fs.readFileSync(file, 'utf8');
  const eol = content.includes('\r\n') ? '\r\n' : '\n';
  const isPage = /(?:\\|\/)(?:pages|[A-Za-z]*Page)\.tsx?$/.test(file);
  if (isPage) {
    const marker = '// UNUSED PAGE: removed because this Premiums page file is not reachable from the app import graph.' + eol;
    if (!content.startsWith('// UNUSED PAGE:')) {
      fs.writeFileSync(file, marker + content, 'utf8');
    }
  }
  report.push({ file: relPath, isPage });
}
fs.writeFileSync(path.join(cwd, '_premium-pruned-report.json'), JSON.stringify({ total: premiumsFiles.length, reachable: premiumsFiles.filter(file => reachable.has(path.normalize(file))).length, unreachable: report.length, report }, null, 2), 'utf8');
for (const file of unreachable) {
  fs.rmSync(file);
  console.log('deleted', path.relative(cwd, file));
}
console.log('Done. Deleted', unreachable.length, 'unreachable Premiums files. Report saved to _premium-pruned-report.json');
