import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const sourceHtml = path.join(
  root,
  'node_modules/@designcodeio/threeui/lib-dist/assets/landing-pages/complete-shelf-v2.html'
);
const portfolioPath = path.join(root, 'src/data/portfolio-projects.json');
const outputPath = path.join(root, 'public/landing-pages/complete-shelf-v2.html');

const ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const TEMPLATE_KEYS = [
  'brackets',
  'paths',
  'caret',
  'orbits',
  'modules',
  'frames',
  'compass',
];
const TEMPLATE_DIMS = [
  { width: 1.02, height: 1.58, depth: 0.26, seed: 11 },
  { width: 1.1, height: 1.46, depth: 0.29, seed: 22 },
  { width: 0.92, height: 1.52, depth: 0.22, seed: 33 },
  { width: 1.08, height: 1.68, depth: 0.25, seed: 44 },
  { width: 1, height: 1.48, depth: 0.3, seed: 55 },
  { width: 0.96, height: 1.57, depth: 0.24, seed: 66 },
  { width: 1.12, height: 1.63, depth: 0.28, seed: 77 },
];
const FALLBACK_HEIGHTS = [390, 356, 374, 404, 365, 385, 398];

const SHELF_ORDER = [
  'zonasea',
  'custody-app',
  'survey-app',
  'mandai-living-schedule',
  'saaa-website',
  'saaa-permit-payment',
  'sgbc-ai',
];

function loadTemplateBooks(html) {
  const start = html.indexOf('const BOOKS = [');
  const end = html.indexOf('];', start) + 1;
  return new Function(`return ${html.slice(start + 14, end)}`)();
}

function buildBook(project, index, template) {
  const roman = ROMANS[index];
  const dims = TEMPLATE_DIMS[index];
  const chapters = project.features.slice(0, 3);
  while (chapters.length < 3) {
    chapters.push(project.role);
  }

  return {
    id: project.id,
    title: project.title,
    roman,
    discipline: project.subtitle,
    note: project.summary.split('.')[0] + '.',
    deck: project.summary,
    binding: `${project.client} · ${project.period}`,
    format: project.role,
    theme: `${project.title} · ${project.subtitle}`,
    motif: project.features[0] ?? project.role,
    motifKey: TEMPLATE_KEYS[index],
    paletteLabel: `${project.title} · ${project.accent}`,
    color: project.colorFrom,
    foil: project.accent,
    palette: {
      ...template.palette,
      paper: project.colorTo,
      paperDeep: project.colorFrom,
      wall: project.colorTo,
      shelf: '#3a2118',
      shelfDark: '#1c0e0a',
      fill: project.accent,
      light: project.accent,
    },
    width: dims.width,
    height: dims.height,
    depth: dims.depth,
    chapters,
    seed: dims.seed,
  };
}

function formatBook(book) {
  const palette = Object.entries(book.palette)
    .map(([key, value]) => `          ${key}: "${value}"`)
    .join(',\n');

  const chapters = book.chapters.map((c) => `"${c.replace(/"/g, '\\"')}"`).join(', ');

  return `      {
        id: "${book.id}",
        title: "${book.title.replace(/"/g, '\\"')}",
        roman: "${book.roman}",
        discipline: "${book.discipline.replace(/"/g, '\\"')}",
        note: "${book.note.replace(/"/g, '\\"')}",
        deck: "${book.deck.replace(/"/g, '\\"')}",
        binding: "${book.binding.replace(/"/g, '\\"')}",
        format: "${book.format.replace(/"/g, '\\"')}",
        theme: "${book.theme.replace(/"/g, '\\"')}",
        motif: "${book.motif.replace(/"/g, '\\"')}",
        motifKey: "${book.motifKey}",
        paletteLabel: "${book.paletteLabel.replace(/"/g, '\\"')}",
        color: "${book.color}",
        foil: "${book.foil}",
        palette: {
${palette}
        },
        width: ${book.width},
        height: ${book.height},
        depth: ${book.depth},
        chapters: [${chapters}],
        seed: ${book.seed}
      }`;
}

function buildFallbackBooks(books) {
  return books
    .map((book, index) => {
      const height = FALLBACK_HEIGHTS[index];
      return `        <article class="fallback-book" style="--book-color:${book.color};--book-foil:${book.foil};--book-height:${height}px"><span>Volume ${book.roman}</span><strong>${book.title}</strong></article>`;
    })
    .join('\n');
}

const portfolio = JSON.parse(fs.readFileSync(portfolioPath, 'utf8'));
const projectById = Object.fromEntries(portfolio.projects.map((p) => [p.id, p]));
const orderedProjects = SHELF_ORDER.map((id) => {
  const project = projectById[id];
  if (!project) throw new Error(`Missing portfolio project: ${id}`);
  return project;
});

let html = fs.readFileSync(sourceHtml, 'utf8');
const templateBooks = loadTemplateBooks(html);
const books = orderedProjects.map((project, index) =>
  buildBook(project, index, templateBooks[index])
);

const booksBlock = `const BOOKS = [\n${books.map(formatBook).join(',\n')}\n    ];`;
const booksStart = html.indexOf('const BOOKS = [');
const booksEnd = html.indexOf('];', booksStart) + 2;
html = html.slice(0, booksStart) + booksBlock + html.slice(booksEnd);

const firstBook = books[0];
html = html
  .replace(
    /content="Working Volumes is an original interactive Three\.js library of seven tactile field guides for contemporary creative tools\."/,
    'content="Portfolio Shelf — seven delivered projects presented as interactive working volumes."'
  )
  .replace(
    /<title>Working Volumes — Seven Tools for Making<\/title>/,
    '<title>Portfolio Shelf — Seven Projects</title>'
  )
  .replace('<strong>Working Volumes</strong>', '<strong>Portfolio Shelf</strong>')
  .replace(
    '<span>Seven field guides for making</span>',
    '<span>Seven projects in the field</span>'
  )
  .replace('<span>Edition 02 · 2026</span>', '<span>Edition 01 · Portfolio</span>')
  .replaceAll('Codex', firstBook.title)
  .replace(
    '<p class="fallback__kicker">Working Volumes · Static catalog</p>',
    '<p class="fallback__kicker">Portfolio Shelf · Static catalog</p>'
  );

const fallbackStart = html.indexOf('<article class="fallback-book"');
const fallbackEnd = html.indexOf('</article>', html.lastIndexOf('fallback-book')) + 10;
html =
  html.slice(0, fallbackStart) + buildFallbackBooks(books) + html.slice(fallbackEnd);

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, html);
console.log(`Wrote ${outputPath} (${books.length} books)`);
