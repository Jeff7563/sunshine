import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('src');

const REPLACEMENTS = [
  ["@/regionAPI/st/pageHooks/index.ts/types", '@/regionAPI/st/st_stock_shared/types'],
  ["@/regionAPI/st/pageHooks/pd_stock-receive/types", '@/regionAPI/st/st_stock_receive/types'],
  ["@/regionAPI/st/pageHooks/pd_stock-cost/types", '@/regionAPI/st/st_stock_cost/types'],
  ["@/regionAPI/st/pageHooks/pd_stock-extras/types", '@/regionAPI/st/st_stock_extras/types'],
  ["@/regionAPI/st/pageHooks/tf_stock-transfer/types", '@/regionAPI/st/st_stock_transfer/types'],
  ["@/regionAPI/st/pageHooks/st_stock-repair/types", '@/regionAPI/st/st_stock_repair/types'],
  ["@/regionAPI/st/pageHooks/st_stock-report/usePagination", '@/regionAPI/hooks/usePagination'],
  ["@/regionAPI/st/pageHooks/tf_stock-transfer/usePagination", '@/regionAPI/hooks/usePagination'],
  ["'../../../pd/stock-receive/types'", "'@/regionAPI/st/st_stock_receive/types'"],
  ['"../../../pd/stock-receive/types"', '"@/regionAPI/st/st_stock_receive/types"'],
  ["'../../../tf/stock-transfer/types'", "'@/regionAPI/st/st_stock_transfer/types'"],
  ['"../../../tf/stock-transfer/types"', '"@/regionAPI/st/st_stock_transfer/types"'],
  ["from '../../../utils/formatDate'", "from '@/utils/core/format'"],
  ['from "../../../utils/formatDate"', 'from "@/utils/core/format"'],
  ["from '../pd/stock-receive/types'", "from '@/regionAPI/st/st_stock_receive/types'"],
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      walk(full, files);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

let changed = 0;
for (const file of walk(ROOT)) {
  let content = fs.readFileSync(file, 'utf8');
  let next = content;
  for (const [from, to] of REPLACEMENTS) {
    next = next.split(from).join(to);
  }
  if (next !== content) {
    fs.writeFileSync(file, next);
    changed++;
  }
}

console.log(`Updated ${changed} files`);
