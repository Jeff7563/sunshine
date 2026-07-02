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

  const match = content.match(
    /createPdLookupCrudApi<([^>]+)>\(\s*'([^']+)',\s*'([^']+)',\s*(\{[\s\S]*?\}\s*as const,)\s*\)(?:\s*as\s*\{[\s\S]*?\})?;/,
  );
  if (!match) {
    console.error('No match:', entry.name);
    continue;
  }

  const [, generics, endpoint, label, methods] = match;
  const next = content.replace(
    /export const \w+ = createPdLookupCrudApi<[^>]+>\([\s\S]*?\)(?:\s*as\s*\{[\s\S]*?\})?;/,
    `export const ${content.match(/export const (\w+) = createPdLookupCrudApi/)[1]} = createPdLookupCrudApi<${generics}>(
  ${methods}
  '${endpoint}',
  '${label}',
);`,
  );

  fs.writeFileSync(apiPath, next, 'utf8');
  console.log('Updated', entry.name);
}
