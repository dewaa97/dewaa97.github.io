import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(__dirname, '..');

export const SHELF_ORDER = [
  'zonasea',
  'custody-app',
  'survey-app',
  'mandai-living-schedule',
  'saaa-website',
  'saaa-permit-payment',
  'sgbc-ai',
];

export const ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

/** Thematic cover photos (not logos) — Unsplash, crop-friendly */
export const COVER_IMAGES = {
  zonasea:
    'https://images.unsplash.com/photo-1494412574643-9d4ffd4d0e3d?auto=format&fit=crop&w=900&h=1350&q=80',
  'custody-app':
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&h=1350&q=80',
  'survey-app':
    'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=900&h=1350&q=80',
  'mandai-living-schedule':
    'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&h=1350&q=80',
  'saaa-website':
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&h=1350&q=80',
  'saaa-permit-payment':
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&h=1350&q=80',
  'sgbc-ai':
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&h=1350&q=80',
};

export function loadPortfolioProjects() {
  const portfolioPath = path.join(root, 'src/data/portfolio-projects.json');
  const portfolio = JSON.parse(fs.readFileSync(portfolioPath, 'utf8'));
  const projectById = Object.fromEntries(portfolio.projects.map((p) => [p.id, p]));
  const orderedProjects = SHELF_ORDER.map((id) => {
    const project = projectById[id];
    if (!project) throw new Error(`Missing portfolio project: ${id}`);
    return project;
  });
  return orderedProjects;
}

export function escapeJsString(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function getPlatform(project) {
  const tokens = [...project.features, ...project.technologies]
    .join(' ')
    .toLowerCase();
  const hasAndroid = tokens.includes('android');
  const hasWeb =
    tokens.includes('web') ||
    project.technologies.some((tech) =>
      ['next.js', 'vercel', 'aws amplify', 'typescript'].includes(tech.toLowerCase())
    );

  if (hasAndroid && hasWeb) return 'Android & Web Apps';
  if (hasAndroid) return 'Android App';
  if (hasWeb) return 'Web App';
  return 'Digital Product';
}

export function getPeriodLabel(project) {
  const match = project.period.match(/\d{4}/g);
  if (!match) return project.period;
  if (match.length === 1) return match[0];
  return `${match[0]}–${match[match.length - 1]}`;
}

export function shortenClient(client) {
  if (client.includes('(JTII)')) return 'JTII';
  if (client.includes('/ Flying Cape')) return client.split('/')[0].trim();
  return client;
}

export function buildBestsellersBook(project, index) {
  const roman = ROMANS[index];
  const highlights = project.highlights.slice(0, 4);
  const steps = highlights.map((highlight, stepIndex) => ({
    title: `Step ${stepIndex + 1}`,
    body: highlight,
  }));

  while (steps.length < 4) {
    steps.push({
      title: project.role,
      body: project.summary,
    });
  }

  return {
    id: project.id,
    title: project.title,
    year: getPeriodLabel(project),
    description: project.summary,
    steps,
    prompt: `${project.role} · ${project.client} — ${project.subtitle}`,
    review: `Delivered as ${getPlatform(project)}. ${project.highlights[0] ?? project.summary}`,
    subtitle: project.subtitle,
    client: shortenClient(project.client),
    role: project.role,
    platform: getPlatform(project),
    coverColor: project.colorFrom,
    coverColorDeep: project.colorTo,
    coverInk: project.accent,
    roman,
    footer: project.features.slice(0, 3).join(' · ') || project.role,
  };
}
