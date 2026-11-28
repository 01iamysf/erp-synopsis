import pagesData from '../../data/pages.json';
import learningData from '../../data/learning.json';
import presentationData from '../../data/presentation.json';
import type {
  Chapter,
  PageContent,
  RouteDef,
  SearchEntry,
  Slide,
} from '../types/content';

export const ROUTES: Record<string, RouteDef> = {
  '/': { title: 'Overview', kind: 'home', key: 'home' },
  '/workflow': { title: 'Workflow', kind: 'content', key: 'workflow' },
  '/features': { title: 'Features', kind: 'content', key: 'features' },
  '/architecture': { title: 'Architecture', kind: 'content', key: 'architecture' },
  '/roadmap': { title: 'Roadmap', kind: 'content', key: 'roadmap' },
  '/business': { title: 'Business', kind: 'content', key: 'business' },
  '/platforms': { title: 'Web & Desktop', kind: 'content', key: 'platforms' },
  '/support': { title: 'Implementation & Support', kind: 'content', key: 'support' },
  '/proposal': { title: 'Management Proposal', kind: 'content', key: 'proposal' },
  '/documentation': { title: 'Documentation', kind: 'content', key: 'documentation' },
  '/learning': { title: 'Learning Guide', kind: 'learning', key: 'learning' },
  '/glossary': { title: 'Glossary', kind: 'glossary', key: 'glossary' },
  '/presentation': { title: 'Presentation', kind: 'presentation', key: 'presentation' },
  '/prototype': { title: 'Interactive Prototype', kind: 'prototype', key: 'prototype' },
  '/prototype/dashboard': { title: 'Dashboard', kind: 'prototype', key: 'prototype/dashboard' },
  '/prototype/products': { title: 'Products', kind: 'prototype', key: 'prototype/products' },
  '/prototype/customers': { title: 'Customers', kind: 'prototype', key: 'prototype/customers' },
  '/prototype/suppliers': { title: 'Suppliers', kind: 'prototype', key: 'prototype/suppliers' },
  '/prototype/purchases': { title: 'Purchases', kind: 'prototype', key: 'prototype/purchases' },
  '/prototype/goods-receipt': { title: 'Goods Receipt', kind: 'prototype', key: 'prototype/goods-receipt' },
  '/prototype/purchase-bills': { title: 'Purchase Bills', kind: 'prototype', key: 'prototype/purchase-bills' },
  '/prototype/inventory': { title: 'Inventory', kind: 'prototype', key: 'prototype/inventory' },
  '/prototype/quotations': { title: 'Quotations', kind: 'prototype', key: 'prototype/quotations' },
  '/prototype/sales': { title: 'Sales', kind: 'prototype', key: 'prototype/sales' },
  '/prototype/sales-returns': { title: 'Sales Returns', kind: 'prototype', key: 'prototype/sales-returns' },
  '/prototype/purchase-returns': { title: 'Purchase Returns', kind: 'prototype', key: 'prototype/purchase-returns' },
  '/prototype/payments': { title: 'Payments', kind: 'prototype', key: 'prototype/payments' },
  '/prototype/accounting': { title: 'Accounting', kind: 'prototype', key: 'prototype/accounting' },
  '/prototype/reports': { title: 'Reports', kind: 'prototype', key: 'prototype/reports' },
  '/prototype/users': { title: 'Users', kind: 'prototype', key: 'prototype/users' },
  '/prototype/settings': { title: 'Settings', kind: 'prototype', key: 'prototype/settings' },
};

export const CONTENT_SLUGS = [
  'workflow',
  'features',
  'architecture',
  'roadmap',
  'business',
  'platforms',
  'support',
  'proposal',
  'documentation',
] as const;

export type ContentSlug = (typeof CONTENT_SLUGS)[number];

const pagesMap = pagesData as Record<string, PageContent>;
const chaptersList = learningData as Chapter[];
const slidesList = presentationData as Slide[];

export function getPage(key: string): PageContent | undefined {
  return pagesMap[key];
}

export function getChapters(): Chapter[] {
  return chaptersList;
}

export function getSlides(): Slide[] {
  return slidesList;
}

export function buildSearchIndex(): SearchEntry[] {
  const index: SearchEntry[] = [];
  for (const [path, route] of Object.entries(ROUTES)) {
    const page = getPage(route.key);
    let text =
      page?.intro ?? `Explore the TradeFlow ${route.title} demonstration.`;
    for (const section of page?.sections ?? []) {
      text += ` ${section.title} ${section.text}`;
    }
    index.push({ title: route.title, path, text });
  }
  for (const chapter of chaptersList) {
    for (const term of chapter.terms) {
      index.push({
        title: term.term,
        path: '/learning',
        anchor: `chapter-${chapter.id}`,
        text: term.definition,
      });
    }
  }
  return index;
}
