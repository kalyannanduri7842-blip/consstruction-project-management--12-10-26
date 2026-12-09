import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const EXCLUDE_DIRS = new Set(['node_modules', 'dist', 'build', '.git', 'coverage']);
const CODE_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.html', '.yml', '.yaml', '.json', '.md']);

function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walk(full));
    } else if (CODE_EXT.has(path.extname(entry.name).toLowerCase()) && entry.name !== 'package-lock.json') {
      results.push(full);
    }
  }
  return results;
}

const files = walk(ROOT);
const summary = { totalFiles: files.length, totalLines: 0, nonEmptyLines: 0, byArea: {} };
for (const f of files) {
  const rel = path.relative(ROOT, f);
  const area = rel.includes(path.sep) ? rel.split(path.sep)[0] : 'root';
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  const nonEmpty = lines.filter((l) => l.trim().length > 0).length;
  summary.totalLines += lines.length;
  summary.nonEmptyLines += nonEmpty;
  summary.byArea[area] = (summary.byArea[area] || 0) + nonEmpty;
}

console.log(JSON.stringify(summary, null, 2));
