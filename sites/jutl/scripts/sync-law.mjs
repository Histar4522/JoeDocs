import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const sourceFile = 'jutl-v1.txt';

function readText(file) {
  return readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
}

const source = readText(new URL('../public/' + sourceFile, import.meta.url));
const chapters = [...source.matchAll(/^# Chapter ([IVX]+) — .+$/gm)];

if (chapters.map((chapter) => chapter[1]).join(' ') !== 'I II III IV V VI VII') {
  throw new Error('Expected chapters I–VII. Review the source structure.');
}

const pages = [
  { slug: 'index', start: 0, end: chapters[0].index },
  ...chapters.map((chapter, index) => ({
    slug: 'chapter-' + chapter[1].toLowerCase(),
    start: chapter.index,
    end: chapters[index + 1]?.index ?? source.length,
  })),
];

function renderPage({ slug, start, end }) {
  const section = source.slice(start, end).trimEnd();
  const titleEnd = section.indexOf('\n');
  const title = section.slice(0, titleEnd).replace(/^# /, '');
  const body = section.slice(titleEnd + 1).trimStart()
    .replace(/^## Article (\d+\.\d+) — .+$/gm, (heading, number) =>
      heading + ' {id="article-' + number + '"}');
  const download = slug === 'index' ? '\n\n[Download JUTL v1.0](./' + sourceFile + ')' : '';
  const banner = slug === 'index' ? '' : '\nbanner:\n  content: "Official JUTL v1.0"';

  return '---\ntitle: ' + JSON.stringify(title) + banner + '\n---\n\n'
    + '<!-- Generated from public/' + sourceFile + ' by npm run docs:sync. -->\n\n'
    + body + download + '\n';
}

const checking = process.argv.includes('--check');
for (const page of pages) {
  const file = new URL('../src/content/docs/' + page.slug + '.md', import.meta.url);
  const expected = renderPage(page);
  if (checking) {
    if (!existsSync(file) || readText(file) !== expected) {
      throw new Error(page.slug + '.md differs from the source. Run npm run docs:sync and review the diff.');
    }
  } else {
    writeFileSync(file, expected);
  }
}
