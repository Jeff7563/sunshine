import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pdRoot = path.join(__dirname, '../frontend/src/regionAPI/pd');

for (const entry of fs.readdirSync(pdRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const apiPath = path.join(pdRoot, entry.name, 'api.ts');
  if (!fs.existsSync(apiPath)) continue;

  let content = fs.readFileSync(apiPath, 'utf8');
  if (!content.includes('createPdLookupCrudApi')) continue;

  const exportMatch = content.match(/export const (\w+) = createPdLookupCrudApi/);
  const genericsMatch = content.match(/createPdLookupCrudApi<([^>]+)>/);
  const methodsMatch = content.match(
    /createPdLookupCrudApi(?:<[^>]+>)?\(\s*(\{[\s\S]*?\}\s*as const,)\s*'([^']+)',\s*'([^']+)',\s*\);/,
  );

  if (!exportMatch || !methodsMatch) {
    console.error('Failed:', entry.name);
    continue;
  }

  const exportName = exportMatch[1];
  const methodsBlock = methodsMatch[1];
  const endpoint = methodsMatch[2];
  const label = methodsMatch[3];
  const constName = `${exportName}Methods`;

  const generics = genericsMatch?.[1]?.trim();
  const genericClause = generics
    ? `<typeof ${constName}, ${generics}>`
    : `<typeof ${constName}>`;

  const next = `import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { ${content.match(/import type \{ ([^}]+) \}/)?.[1] ?? 'PdLookupItem'} } from './types';

const ${constName} = ${methodsBlock.replace(/ as const,$/, ' as const')};

export const ${exportName} = createPdLookupCrudApi${genericClause}(
  ${constName},
  '${endpoint}',
  '${label}',
);
`;

  fs.writeFileSync(apiPath, next, 'utf8');
  console.log('Fixed', entry.name);
}
