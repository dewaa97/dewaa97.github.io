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

const PORTFOLIO_GALLERY_CSS = `
    body.portfolio-showcase .hero-word {
      top: 5vh;
      font-size: clamp(64px, 12vw, 128px);
      opacity: 0.28;
      z-index: 1;
      pointer-events: none;
    }

    .portfolio-gallery {
      position: absolute;
      z-index: 5;
      left: 0;
      right: 0;
      bottom: 0;
      top: auto;
      height: min(64vh, 580px);
      display: flex;
      align-items: flex-end;
      justify-content: flex-start;
      gap: clamp(16px, 2.5vw, 36px);
      padding: 0 clamp(20px, 4vw, 56px) clamp(28px, 5vh, 52px);
      overflow-x: auto;
      overflow-y: hidden;
      scroll-snap-type: x proximity;
      -webkit-overflow-scrolling: touch;
      perspective: 1400px;
      transform-style: preserve-3d;
      scrollbar-width: thin;
    }

    .portfolio-gallery .book-card {
      position: relative !important;
      left: auto !important;
      top: auto !important;
      flex: 0 0 auto;
      width: clamp(148px, 17vw, 228px) !important;
      --local-x: 0px !important;
      --local-y: 0px !important;
      --hover-y: 0px !important;
      --r: var(--portfolio-r, -3deg);
      --yaw: var(--portfolio-yaw, -3deg);
      scroll-snap-align: center;
      overflow: visible;
      transform-style: preserve-3d;
      transform: translate3d(0, var(--hover-y, 0px), 0)
        rotate(var(--portfolio-r, -3deg))
        rotateY(var(--portfolio-yaw, -3deg)) !important;
    }

    .portfolio-gallery .book {
      position: relative !important;
      display: block !important;
      width: 100% !important;
      height: 100% !important;
      transform-style: preserve-3d !important;
    }

    .portfolio-gallery .front-cover {
      overflow: hidden;
    }

    .portfolio-gallery .book-card:nth-child(even) {
      --portfolio-r: 2deg;
      --portfolio-yaw: 2deg;
    }

    .portfolio-gallery .book-card:hover,
    .portfolio-gallery .book-card[data-hovered="true"] {
      --hover-y: -18px !important;
    }

    .portfolio-gallery .cover-copy {
      inset: 7% 7% 6%;
      overflow: hidden;
    }

    .portfolio-gallery .cover-kicker,
    .portfolio-gallery .cover-footer {
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      line-height: 1.35;
      font-size: clamp(7px, 0.55vw, 9px) !important;
    }

    .portfolio-gallery .cover-title {
      font-size: clamp(13px, 1.1vw, 20px) !important;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      white-space: normal !important;
      line-height: 1.05;
      word-break: break-word;
    }

    .portfolio-gallery .cover-subtitle {
      font-size: clamp(8px, 0.65vw, 11px) !important;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      line-height: 1.25;
    }

    @media (max-width: 900px) {
      body.portfolio-showcase .hero-word {
        font-size: clamp(48px, 16vw, 84px);
      }

      .portfolio-gallery {
        height: min(58vh, 480px);
        padding-bottom: 20px;
      }

      .portfolio-gallery .book-card {
        width: clamp(132px, 40vw, 176px) !important;
      }
    }

    [data-mode="detail"] .portfolio-gallery {
      display: block;
      inset: 0;
      height: 100%;
      padding: 0;
      overflow: visible;
    }

    [data-mode="detail"] .portfolio-gallery .book-card.selected {
      position: absolute !important;
      left: 27% !important;
      top: 50% !important;
      width: min(30vw, 415px) !important;
      transform: translate3d(-50%, -50%, 0) rotate(-3deg) !important;
    }

    [data-mode="detail"] .portfolio-gallery .book-card:not(.selected) {
      position: absolute !important;
      pointer-events: none;
    }

    @media (max-width: 900px) {
      [data-mode="detail"] .portfolio-gallery .book-card.selected {
        left: 50% !important;
        top: 50svh !important;
        width: min(58vw, 340px) !important;
      }
    }
`;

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

      return `        "${escapeJsString(book.id)}": {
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
    .map(
      (book) => `    .book-card[data-book="${book.id}"] .cover-copy {
      --cover-ink: ${book.coverInk};
    }`
    )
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
              <span class="cover-kicker">${escapeJsString(book.client)}</span>
              <span class="cover-title">${escapeJsString(book.title)}</span>
              <span class="cover-subtitle">${escapeJsString(book.platform)}</span>
              <span></span>
              <span class="cover-footer">${escapeJsString(book.year)}</span>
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

function removeLegacyBookPositioning(html) {
  const patterns = [
    /    \.book-card\[data-book="codex"\] \{[\s\S]*?    \.book-card\[data-book="cursor"\] \{[\s\S]*?\}\n\n/g,
    /      \.book-card\[data-book="codex"\] \{[\s\S]*?      \.book-card\[data-book="cursor"\] \{[\s\S]*?\}\n\n/g,
  ];

  return patterns.reduce((next, pattern) => next.replace(pattern, ''), html);
}

function replaceCoverInkRules(html, cardCss) {
  return html.replace(
    /    \.book-card\[data-book="codex"\] \.cover-copy \{[\s\S]*?    \.book-card\[data-book="cursor"\] \.cover-copy \{[\s\S]*?\}\n/,
    `${cardCss}\n`
  );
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

  html = removeLegacyBookPositioning(html);
  html = replaceCoverInkRules(html, cardCss);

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
    .replace('<h1 class="hero-word" aria-hidden="true">Agents</h1>', '<h1 class="hero-word" aria-hidden="true">Work</h1>')
    .replace('<body data-mode="gallery"', '<body class="portfolio-showcase" data-mode="gallery"')
    .replace('<h2 class="detail-title" id="detailTitle">Claude Code</h2>', `<h2 class="detail-title" id="detailTitle">${escapeJsString(firstBook.title)}</h2>`)
    .replace('id="gettingStartedLabel">Getting started</p>', 'id="gettingStartedLabel">Highlights</p>')
    .replace('id="firstPromptLabel">Your first prompt</p>', 'id="firstPromptLabel">Role &amp; scope</p>')
    .replace('id="reviewLabel">Before you ship</p>', 'id="reviewLabel">Delivery notes</p>')
    .replace('<span class="review-source">Field Notes</span>', '<span class="review-source">Portfolio Notes</span>')
    .replace('Field edition', 'Portfolio edition')
    .replace('data-toast="Field edition · 2026"', `data-toast="Portfolio edition · ${escapeJsString(firstBook.year)}"`)
    .replace('>Field Edition</button>', '>Portfolio Edition</button>')
    .replace('<li><a class="menu-link" href="#" data-menu-close>Volumes</a></li>', '<li><a class="menu-link" href="#" data-menu-close>Projects</a></li>')
    .replace('</style>', `${PORTFOLIO_GALLERY_CSS}\n  </style>`);
}

const projects = loadPortfolioProjects();
const books = projects.map((project, index) => buildBestsellersBook(project, index));

let html = fs.readFileSync(sourceHtml, 'utf8');
html = patchBestsellersHtml(html, books);

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, html);
console.log(`Wrote ${outputPath} (${books.length} books, ${(html.length / 1024).toFixed(0)} KB)`);
