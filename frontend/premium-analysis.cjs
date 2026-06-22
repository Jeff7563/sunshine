const fs = require('fs');
const path = require('path');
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
    const rel = spec.slice(2);
    const abs = path.join(srcRoot, rel);
    if (fileSet.has(path.normalize(abs))) return path.normalize(abs);
    for (const ext of extOrder) {
      if (fileSet.has(path.normalize(abs + ext))) return path.normalize(abs + ext);
    }
    if (fileSet.has(path.normalize(abs + '/index.ts'))) return path.normalize(abs + '/index.ts');
    if (fileSet.has(path.normalize(abs + '/index.tsx'))) return path.normalize(abs + '/index.tsx');
    return null;
  }
  if (spec.startsWith('./') || spec.startsWith('../')) {
    const abs = path.join(path.dirname(importer), spec);
    if (fileSet.has(path.normalize(abs))) return path.normalize(abs);
    for (const ext of extOrder) {
      if (fileSet.has(path.normalize(abs + ext))) return path.normalize(abs + ext);
    }
    if (fileSet.has(path.normalize(abs + '/index.ts'))) return path.normalize(abs + '/index.ts');
    if (fileSet.has(path.normalize(abs + '/index.tsx'))) return path.normalize(abs + '/index.tsx');
    return null;
  }
  return null;
}
const importRegex = /(?:import\s+(?:[^'\"]+\s+from\s+)?|export\s+(?:\*\s+from\s+|\{[^}]*\}\s+from\s+)?|require\()\s*['\"]([^'\"]+)['\"]/g;
const graph = new Map();
for (const file of allFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const imports = new Set();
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
    stack.push(root);
    reachable.add(root);
  } else {
    console.error('MISSING ROOT', root);
  }
}
while (stack.length) {
  const cur = stack.pop();
  const deps = graph.get(cur) || [];
  for (const dep of deps) {
    if (!reachable.has(dep)) {
      reachable.add(dep);
      stack.push(dep);
    }
  }
}
const premiumsRoot = path.normalize(path.join(srcRoot, 'features', 'premiums'));
const premiumsFiles = allFiles.filter(f => path.normalize(f).startsWith(premiumsRoot));
const unreachable = premiumsFiles.filter(f => !reachable.has(path.normalize(f))).sort();
console.log('TOTAL_PREMIUMS', premiumsFiles.length);
console.log('REACHABLE', premiumsFiles.filter(f => reachable.has(path.normalize(f))).length);
console.log('UNREACHABLE', unreachable.length);
for (const f of unreachable) console.log(f);
