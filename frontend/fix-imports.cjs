const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const targetDir = path.join(__dirname, 'src');
const files = walk(targetDir);

let count = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  // Replace default imports: import DashboardMainTable from "@/components/DashboardMainTable"
  content = content.replace(/import\s+([a-zA-Z0-9_]+)\s+from\s+['"]@\/components\/([a-zA-Z0-9_]+)['"];/g, "import { $1 } from '@/components';");
  
  // Replace named imports: import { Something } from "@/components/Something"
  content = content.replace(/import\s+{\s*([a-zA-Z0-9_,\s]+)\s*}\s+from\s+['"]@\/components\/[a-zA-Z0-9_]+['"];/g, "import { $1 } from '@/components';");
  
  // Replace type imports: import type { Something } from "@/components/Something"
  content = content.replace(/import\s+type\s+{\s*([a-zA-Z0-9_,\s]+)\s*}\s+from\s+['"]@\/components\/[a-zA-Z0-9_]+['"];/g, "import type { $1 } from '@/components';");

  // Also replace any remaining deep relative imports just in case
  content = content.replace(/import\s+([a-zA-Z0-9_]+)\s+from\s+['"](?:\.\.\/)+components\/([a-zA-Z0-9_]+)['"];/g, "import { $1 } from '@/components';");
  content = content.replace(/import\s+{\s*([a-zA-Z0-9_,\s]+)\s*}\s+from\s+['"](?:\.\.\/)+components\/[a-zA-Z0-9_]+['"];/g, "import { $1 } from '@/components';");
  content = content.replace(/import\s+type\s+{\s*([a-zA-Z0-9_,\s]+)\s*}\s+from\s+['"](?:\.\.\/)+components\/[a-zA-Z0-9_]+['"];/g, "import type { $1 } from '@/components';");

  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    count++;
    console.log(`Updated: ${file}`);
  }
});

console.log(`Updated ${count} files.`);
