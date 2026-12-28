/**
 * Copies the posts listed in src/data/blog.json from risav.dev's GitHub backup into this site.
 *
 *   npm run blog:sync                    clones the backup, then copies
 *   npm run blog:sync -- --from <dir>    copies from a clone you already have
 *
 * risav.dev (Hashnode) stays the place where posts are written, and Hashnode pushes every edit to
 * the backup. This script owns everything in src/content/blog and src/assets/blog, so edit a post
 * on risav.dev, not here. It leaves the text alone and changes five things around it: images are
 * downloaded (a cover with a model label is copied from the backup instead), links between listed posts point at /blog, Hashnode's `align` marks are dropped, a
 * formula written as `$$…$$` on one line is spread over three so it is set as a block, and a body
 * with first-level headings moves down a level, below the page title.
 */
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const postsDir = join(root, 'src/content/blog');
const imagesDir = join(root, 'src/assets/blog');
const manifest = JSON.parse(await readFile(join(root, 'src/data/blog.json'), 'utf8'));
const listed = new Set(manifest.posts.map(({ slug }) => slug));

/** Hashnode's front matter is flat `key: value` lines, with quotes around some of the values. */
function parse(text) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text.replaceAll('\r\n', '\n'));
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split('\n')) {
    const at = line.indexOf(':');
    if (at < 1) continue;
    const value = line.slice(at + 1).trim();
    fields[line.slice(0, at)] = value.startsWith('"') ? JSON.parse(value) : value;
  }
  return { fields, body: match[2].trim() };
}

const usedImages = new Set();
const onDisk = new Set(await readdir(imagesDir).catch(() => []));

/** An image kept in the backup itself, under images/. */
const OWN = 'https://raw.githubusercontent.com/risavkarna/blog/master/images/';

/** Downloads a Hashnode image once and returns its file name. Each upload has its own address. */
async function image(url) {
  if (url.startsWith(OWN)) {
    const name = basename(url);
    await copyFile(join(source, 'images', name), join(imagesDir, name));
    usedImages.add(name);
    onDisk.add(name);
    return name;
  }
  const { hostname, pathname } = new URL(url);
  if (hostname !== 'cdn.hashnode.com') throw new Error(`Image on an unexpected host: ${url}`);
  const name = basename(pathname);
  usedImages.add(name);
  if (!onDisk.has(name)) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} for ${url}`);
    await writeFile(join(imagesDir, name), Buffer.from(await response.arrayBuffer()));
    onDisk.add(name);
  }
  return name;
}

/** A cover with a model label, kept in the backup's images/labelled, stands in for Hashnode's. */
async function coverImage(url) {
  const name = basename(new URL(url).pathname);
  if (!labelled.has(name)) return image(url);
  await copyFile(join(source, 'images/labelled', name), join(imagesDir, name));
  usedImages.add(name);
  onDisk.add(name);
  return name;
}

/** Runs `change` on the prose only, leaving fenced code blocks as they are. */
const outsideCode = (body, change) =>
  body
    .split(/(^```[\s\S]*?^```[^\S\n]*$)/m)
    .map((part, index) => (index % 2 ? part : change(part)))
    .join('');

async function convert({ fields, body }) {
  const hasTopHeading = outsideCode(body, (text) => text)
    .split(/^```[\s\S]*?^```[^\S\n]*$/m)
    .some((text) => /^# /m.test(text));

  let text = outsideCode(body, (prose) => {
    let next = prose
      .replace(/(!\[[^\]]*\]\([^\s)]+) align="[a-z]+"\)/g, '$1)')
      .replace(/^\$\$(.+)\$\$$/gm, (_, formula) => `$$\n${formula}\n$$`)
      // Money, as in $9 an hour, is not the start of a formula.
      .replace(/(^|[\s([£+])\$(?=\d)/gm, '$1\\$')
      .replace(/https:\/\/risav\.dev\/([a-z0-9-]+)(?=[)\s>#?]|$)/g, (link, slug) =>
        listed.has(slug) ? `/blog/${slug}` : link,
      );
    if (hasTopHeading) next = next.replace(/^(#{1,5}) /gm, '#$1 ');
    return next;
  });

  for (const [, url] of [...text.matchAll(/!\[[^\]]*\]\((https?:[^\s)]+)\)/g)]) {
    text = text.replaceAll(`](${url})`, `](../../assets/blog/${await image(url)})`);
  }

  const cover = fields.cover ? await coverImage(fields.cover) : undefined;
  const head = {
    title: fields.title,
    date: fields.datePublished,
    ...(cover && { cover: `../../assets/blog/${cover}` }),
  };
  const lines = Object.entries(head).map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
  return `---\n${lines.join('\n')}\n---\n\n${text}\n`;
}

const fromFlag = process.argv.indexOf('--from');
let source = fromFlag > 0 ? process.argv[fromFlag + 1] : undefined;
let cloned;
if (!source) {
  cloned = await mkdtemp(join(tmpdir(), 'risav-dev-'));
  execFileSync('git', ['clone', '--quiet', '--depth', '1', manifest.repository, cloned]);
  source = cloned;
}

const labelled = new Set(await readdir(join(source, 'images/labelled')).catch(() => []));

await mkdir(postsDir, { recursive: true });
await mkdir(imagesDir, { recursive: true });

const found = new Map();
for (const file of await readdir(source)) {
  if (!file.endsWith('.md')) continue;
  const post = parse(await readFile(join(source, file), 'utf8'));
  if (post && listed.has(post.fields.slug)) found.set(post.fields.slug, post);
}

// Stop before touching anything if a listed post has gone, so a bad backup never empties the blog.
const missing = [...listed].filter((slug) => !found.has(slug));
if (missing.length) throw new Error(`Not in the backup: ${missing.join(', ')}`);

for (const [slug, post] of found) {
  await writeFile(join(postsDir, `${slug}.md`), await convert(post));
}
for (const file of await readdir(postsDir)) {
  if (!listed.has(basename(file, '.md'))) await rm(join(postsDir, file));
}
for (const file of onDisk) {
  if (!usedImages.has(file)) await rm(join(imagesDir, file));
}
if (cloned) await rm(cloned, { recursive: true });
console.log(`${found.size} posts, ${usedImages.size} images`);
