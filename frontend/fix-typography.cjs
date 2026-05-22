const fs = require('fs');
const path = require('path');

const filesToFix = [
  'C:\\Projects\\sunshine\\frontend\\src\\components\\forms\\FormLayout.tsx',
  'C:\\Projects\\sunshine\\frontend\\src\\components\\forms\\InputField.tsx',
  'C:\\Projects\\sunshine\\frontend\\src\\components\\forms\\SegmentedControl.tsx',
  'C:\\Projects\\sunshine\\frontend\\src\\components\\layout\\PageHeader.tsx',
  'C:\\Projects\\sunshine\\frontend\\src\\components\\layout\\StickyFormHeader.tsx'
];

filesToFix.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/from\s+['"]\.\/Typography['"];/g, "from '../data-display/Typography';");
  fs.writeFileSync(file, content, 'utf8');
  console.log(`Updated Typography import in ${path.basename(file)}`);
});
