// Скачивание голосовой модели через GitHub API (файлы хранятся в git-lfs,
// но нам нужен сам блоб, поэтому тянем через дерево и blobs API).
import fs from 'node:fs';
import zlib from 'node:zlib';

const [repo, path, out] = process.argv.slice(2);
const token = process.env.GH_TOKEN || '';
async function api(p) {
  const r = await fetch(`https://api.github.com${p}`, { headers: { Authorization: `token ${token}`, Accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error(`${p}: ${r.status}`);
  return r.json();
}
const tree = await api(`/repos/${repo}/git/trees/HEAD?recursive=1`);
const node = tree.tree.find((t) => t.path === path);
if (!node) { console.error('not found'); process.exit(1); }
console.log('sha', node.sha, 'size', node.size);
const blob = await api(`/repos/${repo}/git/blobs/${node.sha}`);
const buf = Buffer.from(blob.content, 'base64');
fs.writeFileSync(out, buf);
console.log('saved', out, buf.length);
