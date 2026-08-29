import fs from 'node:fs';
import path from 'node:path';
import {
  buildBestsellersBook,
  escapeJsString,
  loadPortfolioProjects,
  root,
} from './portfolio-landing-shared.mjs';

const sourceHtml = path.join(
  root,
  'node_modules/@designcodeio/threeui/lib-dist/assets/landing-pages/bestsellers-book-showcase.html'
);
const outputPath = path.join(root, 'public/landing-pages/bestsellers-book-showcase.html');

const CARD_LAYOUTS = [
  { x: '9%', y: '41%', w: 'min(19vw, 270px)', r: '-11deg', yaw: '-7deg', z: 1 },
  { x: '21%', y: '31%', w: 'min(20vw, 285px)', r: '-6deg', yaw: '-4deg', z: 2 },
  { x: '34%', y: '27%', w: 'min(21vw, 295px)', r: '-2deg', yaw: '-1deg', z: 3 },
  { x: '48%', y: '25%', w: 'min(22vw, 305px)', r: '1deg', yaw: '1deg', z: 5 },
  { x: '61%', y: '28%', w: 'min(21vw, 295px)', r: '4deg', yaw: '3deg', z: 4 },
  { x: '74%', y: '34%', w: 'min(20vw, 285px)', r: '8deg', yaw: '5deg', z: 3 },
  { x: '87%', y: '41%', w: 'min(18vw, 265px)', r: '12deg', yaw: '7deg', z: 2 },
];

function formatBooksObject(books) {
  const entries = books
    .map((book) => {
      const steps = book.steps
        .map(
          (step) => `            {
              title: "${escapeJsString(step.title)}",
              body: "${escapeJsString(step.body)}"
            }`
        )
        .join(',\n');

      return `        ${book.id}: {
          title: "${escapeJsString(book.title)}",
          year: "${escapeJsString(book.year)}",
          description: "${escapeJsString(book.description)}",
          steps: [
${steps}
          ],
          prompt: "${escapeJsString(book.prompt)}",
          review: "${escapeJsString(book.review)}"
        }`;
    })
    .join(',\n');

  return `const books = {\n${entries}\n      };`;
}

function buildCardCss(books) {
  return books
    .map((book, index) => {
      const layout = CARD_LAYOUTS[index] ?? CARD_LAYOUTS[CARD_LAYOUTS.length - 1];
      return `    .book-card[data-book="${book.id}"] {
      --x: ${layout.x};
      --y: ${layout.y};
      --w: ${layout.w};
      --r: ${layout.r};
      --yaw: ${layout.yaw};
      z-index: ${layout.z};
    }

    .book-card[data-book="${book.id}"] .cover-copy {
      --cover-ink: ${book.coverInk};
    }`;
    })
    .join('\n\n');
}

function buildCardHtml(book) {
  return `      <button
        class="book-card"
        type="button"
        data-book="${book.id}"
        aria-label="Open ${escapeJsString(book.title)} details"
        style="
          --cover-color: ${book.coverColor};
          --cover: linear-gradient(145deg, ${book.coverColor}, ${book.coverColorDeep});
          --cover-ink: ${book.coverInk};
        "
      >
        <span class="book" aria-hidden="true">
          <span class="book-shadow"></span>
          <span class="book-back"></span>
          <span class="page-block"></span>
          <span class="page-fan"><i></i><i></i><i></i><i></i></span>
          <span class="front-cover">
            <span class="cover-copy">
              <span class="cover-kicker">${escapeJsString(book.subtitle)}</span>
              <span class="cover-title">${escapeJsString(book.title)}</span>
              <span class="cover-subtitle">${escapeJsString(book.platform)}</span>
              <span></span>
              <span class="cover-footer">${escapeJsString(book.footer)}</span>
            </span>
          </span>
          <span class="open-badge">Read</span>
        </span>
      </button>`;
}

function buildGallerySection(books) {
  return `    <section class="gallery portfolio-gallery" aria-label="Portfolio project field guides">
${books.map(buildCardHtml).join('\n')}
    </section>`;
}

function replaceBetween(html, startMarker, endMarker, replacement) {
  const start = html.indexOf(startMarker);
  if (start < 0) throw new Error(`Missing marker: ${startMarker}`);
  const end = html.indexOf(endMarker, start + startMarker.length);
  if (end < 0) throw new Error(`Missing end marker: ${endMarker}`);
  return html.slice(0, start) + replacement + html.slice(end);
}

function patchBestsellersHtml(html, books) {
  const cardCss = buildCardCss(books);
  const gallery = buildGallerySection(books);
  const booksBlock = formatBooksObject(books);
  const firstBook = books[0];

  html = replaceBetween(
    html,
    '<section class="gallery"',
    '</section>',
    gallery.trim()
  );

  const booksStart = html.indexOf('const books = {');
  const booksEnd = html.indexOf('};', booksStart) + 2;
  html = html.slice(0, booksStart) + booksBlock + html.slice(booksEnd);

  html = html.replace(
    /\.book-card\[data-book="codex"\][\s\S]*?\.book-card\[data-book="cursor"\] \.cover-copy \{[\s\S]*?\}/,
    cardCss
  );

  html = html.replace(
    /\.book-card\[data-book="codex"\][\s\S]*?\.book-card\[data-book="cursor"\] \{[\s\S]*?z-index: 2;\n    \}/,
    cardCss
  );

  return html
    .replace(
      'content="An earth-toned interactive field library for Codex, Claude Code, and Cursor."',
      'content="Portfolio field guides — delivered projects presented as an editorial book showcase."'
    )
    .replace(
      '<title>Field Manuals — Tools for Thought</title>',
      '<title>Portfolio Field Guides — Delivered Work</title>'
    )
    .replace(
      'aria-label="Field Manuals home">Field Manuals</a>',
      'aria-label="Portfolio Field Guides home">Portfolio Field Guides</a>'
    )
    .replace('<h1 class="hero-word" aria-hidden="true">Agents</h1>', '<h1 class="hero-word" aria-hidden="true">Projects</h1>')
    .replace('<h2 class="detail-title" id="detailTitle">Claude Code</h2>', `<h2 class="detail-title" id="detailTitle">${escapeJsString(firstBook.title)}</h2>`)
    .replace('id="gettingStartedLabel">Getting started</p>', 'id="gettingStartedLabel">Highlights</p>')
    .replace('id="firstPromptLabel">Your first prompt</p>', 'id="firstPromptLabel">Role &amp; scope</p>')
    .replace('id="reviewLabel">Before you ship</p>', 'id="reviewLabel">Delivery notes</p>')
    .replace('<span class="review-source">Field Notes</span>', '<span class="review-source">Portfolio Notes</span>')
    .replace('Field edition', 'Portfolio edition')
    .replace('data-toast="Field edition · 2026"', `data-toast="Portfolio edition · ${escapeJsString(firstBook.year)}"`)
    .replace('>Field Edition</button>', '>Portfolio Edition</button>')
    .replace('<li><a class="menu-link" href="#" data-menu-close>Volumes</a></li>', '<li><a class="menu-link" href="#" data-menu-close>Projects</a></li>')
    .replace(
      '</style>',
      `
    .portfolio-gallery {
      overflow-x: auto;
      overflow-y: hidden;
      scrollbar-width: thin;
    }

    @media (max-width: 1100px) {
      .portfolio-gallery {
        align-items: flex-end;
        padding-bottom: 2rem;
      }

      .book-card[data-book] {
        --w: min(42vw, 320px) !important;
      }
    }
  </style>`
    );
}

const projects = loadPortfolioProjects();
const books = projects.map((project, index) => buildBestsellersBook(project, index));

let html = fs.readFileSync(sourceHtml, 'utf8');
html = patchBestsellersHtml(html, books);

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, html);
console.log(`Wrote ${outputPath} (${books.length} books, ${(html.length / 1024).toFixed(0)} KB)`);
