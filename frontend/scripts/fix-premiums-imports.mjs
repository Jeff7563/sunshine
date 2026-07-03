import fs from 'fs';
import path from 'path';

const srcRoot = path.resolve('src');

function rel(p) {
  return path.relative(srcRoot, p).replace(/\\/g, '/');
}

function walkTs(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'node_modules') continue;
      walkTs(p, files);
    } else if (/\.(ts|tsx)$/.test(ent.name)) files.push(p);
  }
  return files;
}

function premiumsModuleKey(fileRel) {
  let sub = fileRel.replace('features/premiums/', '');
  sub = sub.replace(/\/pages\/[^/]+$/, '');
  sub = sub.replace(/\/components\/.*$/, '');
  sub = sub.replace(/\/[^/]+\.tsx$/, '');
  return sub.replace(/\//g, '_');
}

function resolvePremiumsImport(fileRel, kind) {
  const key = premiumsModuleKey(fileRel);
  return `@/regionAPI/pr/pageHooks/${key}/${kind}`;
}

let updated = 0;
for (const file of walkTs(path.join(srcRoot, 'features/premiums'))) {
  const fileRel = rel(file);
  let content = fs.readFileSync(file, 'utf8');
  let next = content;

  // Fix broken paths that include .tsx in the middle
  next = next.replace(
    /@\/regionAPI\/pr\/pageHooks\/[^'"]+\.tsx\/(constants|types)/g,
    (match, kind) => resolvePremiumsImport(fileRel, kind),
  );

  // Fix remaining relative constants in premiums (components one level up)
  next = next.replace(/from ['"]\.\.\/constants['"]/g, () => `from '${resolvePremiumsImport(fileRel, 'constants')}'`);
  next = next.replace(/from ['"]\.\/constants['"]/g, () => `from '${resolvePremiumsImport(fileRel, 'constants')}'`);
  next = next.replace(/from ['"]\.\.\/types['"]/g, () => `from '${resolvePremiumsImport(fileRel, 'types')}'`);
  next = next.replace(/from ['"]\.\/types['"]/g, () => `from '${resolvePremiumsImport(fileRel, 'types')}'`);

  // transfer utils
  next = next.replace(
    /from ['"]\.\.\/utils\/transferUser['"]/g,
    "from '@/regionAPI/pr/pageHooks/transfer/utils/transferUser'",
  );

  if (next !== content) {
    fs.writeFileSync(file, next);
    updated++;
  }
}

// Fix parameters paths missed earlier
for (const file of walkTs(path.join(srcRoot, 'features/parameters'))) {
  let content = fs.readFileSync(file, 'utf8');
  let next = content;

  next = next.replace(
    /from ['"]\.\.\/\.\.\/utils\/excelTemplates['"]/g,
    "from '@/regionAPI/parameters/pageHooks/setup-product_product-price/utils/excelTemplates'",
  );
  next = next.replace(
    /from ['"]\.\.\/utils\/excelTemplates['"]/g,
    "from '@/regionAPI/parameters/pageHooks/setup-product_product-price/utils/excelTemplates'",
  );
  next = next.replace(
    /from ['"]\.\.\/\.\.\/shared\/hooks\/useSetupCrud['"]/g,
    "from '@/regionAPI/hooks/useSetupCrud'",
  );
  next = next.replace(
    /from ['"]\.\.\/constants['"]/g,
    (m) => {
      const fileRel = rel(file);
      if (!fileRel.includes('customer-profile')) return m;
      return "from '@/regionAPI/parameters/constants/setup-sell/customer-profile/constants'";
    },
  );

  if (next !== content) {
    fs.writeFileSync(file, next);
    updated++;
  }
}

console.log(JSON.stringify({ updated }, null, 2));
