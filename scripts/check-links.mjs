// Checks every local file and #anchor referenced by the HTML and CSS files in the site root.
// Matching is case-sensitive, because the live server is and Windows is not.
// Usage: node scripts/check-links.mjs [site folder]
import { readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';

const root = process.argv[2] || join(import.meta.dirname, '..');
const files = new Set(readdirSync(root, { recursive: true }).map((name) => name.replaceAll('\\', '/')));
const pages = [...files].filter((name) => /^[^/]+\.(html|css)$/.test(name));
const read = (name) => readFileSync(join(root, name), 'utf8').replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, '');
const ids = (name) => new Set([...read(name).matchAll(/\sid=["']([^"']+)["']/g)].map((match) => match[1]));

const patterns = [
    /\s(?:src|href|xlink:href|action|poster)=(["'])(.*?)\1/g,
    /url\(\s*(["']?)(.*?)\1\s*\)/g,
    /(["'`])([^"'`<>\n]+\.(?:html|css|js|jpe?g|png|svg|webp|gif))\1/g, // paths inside inline scripts
];

let checked = 0;
const problems = new Set();
for (const page of pages) {
    const text = read(page);
    for (const pattern of patterns) {
        for (const [, , ref] of text.matchAll(pattern)) {
            if (/^(https?:|\/\/|data:|mailto:|tel:)/.test(ref) || ref.includes('${')) continue;
            checked++;
            const [path, hash] = decodeURI(ref).split('#');
            const clean = path.split('?')[0];
            const target = clean ? posix.join(clean.startsWith('/') ? '' : posix.dirname(page), clean.replace(/^\//, '')) : page;
            const file = target === '.' ? 'index.html' : target;
            if (!ref || ref === '#') problems.add(`${page}: empty link "${ref}"`);
            else if (clean.includes('//') || !files.has(file)) problems.add(`${page}: missing file "${ref}"`);
            else if (hash && !ids(file).has(hash)) problems.add(`${page}: missing anchor "${ref}"`);
        }
    }
}

problems.forEach((problem) => console.error(problem));
console.log(`${checked} local references in ${pages.length} files, ${problems.size} broken`);
process.exitCode = problems.size || !checked ? 1 : 0;
