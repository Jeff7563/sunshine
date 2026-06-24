const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'src', 'features', 'rbac');

function removeShadow(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            removeShadow(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            // Remove Tailwind shadow classes: shadow, shadow-sm, shadow-md, shadow-lg, shadow-xl, shadow-2xl, shadow-inner, shadow-none, shadow-[...]
            // Also removes optional leading space to prevent double spaces
            let newContent = content.replace(/\s+shadow(?:-(?:sm|md|lg|xl|2xl|inner|none|\[.*?\]))?(?=\s|"|'|`)/g, '');
            if (content !== newContent) {
                fs.writeFileSync(fullPath, newContent, 'utf8');
                console.log('Removed shadow from:', fullPath);
            }
        }
    }
}

removeShadow(targetDir);
console.log('Done!');
