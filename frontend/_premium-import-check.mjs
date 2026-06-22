import fs from 'fs';
import path from 'path';
const cwd = process.cwd();
const srcRoot = path.join(cwd, 'src');
const file = path.join(srcRoot, 'routes', 'appRoutes.tsx');
const text = fs.readFileSync(file, 'utf8');
const importRegex = /(?:import\s+(?:[^'\"]+\s+from\s+)?|export\s+(?:\*\s+from\s+|\{[^}]*\}\s+from\s+)?|require\()\s*['\"]([^'\"]+)['\"]/g;
let m;
const imports = [];
while ((m = importRegex.exec(text)) !== null) {
  imports.push(m[1]);
}
console.log('TOTAL IMPORTS', imports.length);
imports.filter(i => i.includes('@/features/premiums')).forEach(i => console.log(i));
function resolve(spec) {
  if (spec.startsWith('@/')) {
    const abs = path.join(srcRoot, spec.slice(2));
    const candidates = [abs, abs + '.ts', abs + '.tsx', path.join(abs, 'index.ts'), path.join(abs, 'index.tsx')];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
  }
  return null;
}
const samples = [
  '@/features/premiums/gift-spare/withdrawal/PremiumsWithdrawalPage',
  '@/features/premiums/product/backlog/pages/PremiumsBacklogPage',
  '@/features/premiums/product/price-update/PremiumsPriceUpdatePage'
];
for (const s of samples) {
  console.log(s, '=>', resolve(s));
}
