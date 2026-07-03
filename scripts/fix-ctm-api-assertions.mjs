import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const regionApiRoot = path.join(__dirname, '../frontend/src/regionAPI/ctm');

for (const entry of fs.readdirSync(regionApiRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const apiPath = path.join(regionApiRoot, entry.name, 'api.ts');
  if (!fs.existsSync(apiPath)) continue;

  let content = fs.readFileSync(apiPath, 'utf8');
  if (!content.includes('createCtmCrudApi')) continue;

  const assertionMatch = content.match(
    /\}\) as \{([\s\S]*?)\};\s*\n\nexport const (\w+) = createCtmCrudApi/,
  );
  if (!assertionMatch) {
    console.log('Skip (no broken assertion):', entry.name);
    continue;
  }

  const assertionBody = assertionMatch[1];
  const exportName = assertionMatch[2];

  content = content.replace(
    /\}\) as \{[\s\S]*?\};\s*\n\nexport const \w+ = createCtmCrudApi[\s\S]*?\);\s*$/m,
    `});\n\nexport const ${exportName} = createCtmCrudApi${content.match(/export const \w+ = createCtmCrudApi([\s\S]*)\);/)[1]}) as {${assertionBody}};\n`,
  );

  fs.writeFileSync(apiPath, content, 'utf8');
  console.log('Fixed', entry.name);
}
