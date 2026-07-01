import fs from 'fs';
import path from 'path';

const root = path.resolve('src');
const replacements = [
  ['@/features/parameters/shared/components/', '@/components/setup/'],
  ['../../../../parameters/shared/components/', '@/components/setup/'],
  ['@/features/parameters/shared/utils/filterUtils', '@/utils/filterUtils'],
  ["from '@/shared'", "from '@/components/pagination'"],
  ['from "@/shared"', 'from "@/components/pagination"'],
  ['@/features/sales/customer/services/thaiIdCardApi', '@/regionAPI/th/thai_id_reader/thaiIdCardApi'],
  ['@/shared/devAccess', '@/utils/devAccess'],
  ['@/features/parameters/shared/utils/auditLogger', '@/utils/auditLogger'],
];

const relativePatterns = [
  [/from ['"](?:\.\.\/)+shared\/components\/([^'"]+)['"]/g, "from '@/components/setup/$1'"],
  [/from ['"](?:\.\.\/)+shared\/utils\/filterUtils['"]/g, "from '@/utils/filterUtils'"],
];

let count = 0;

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(ent.name)) {
      const c = fs.readFileSync(p, 'utf8');
      let n = c;
      for (const [a, b] of replacements) n = n.split(a).join(b);
      for (const [pattern, replacement] of relativePatterns) n = n.replace(pattern, replacement);
      if (n !== c) {
        fs.writeFileSync(p, n);
        count++;
      }
    }
  }
}

walk(root);
console.log('updated', count, 'files');
