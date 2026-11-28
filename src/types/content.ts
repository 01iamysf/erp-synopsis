export interface PageSection {
  title: string;
  text: string;
  items: string[];
}

export interface PageContent {
  title: string;
  eyebrow: string;
  intro: string;
  sections: PageSection[];
}

export interface ChapterTerm {
  term: string;
  definition: string;
}

export interface ChapterQuiz {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Chapter {
  id: number;
  title: string;
  category: string;
  module: string;
  example: string;
  exercise: string;
  quiz: ChapterQuiz;
  level: string;
  terms: ChapterTerm[];
}

export interface Slide {
  title: string;
  kicker: string;
  text: string;
}

export interface SearchEntry {
  title: string;
  path: string;
  anchor?: string;
  text: string;
}

export type RouteKind =
  | 'home'
  | 'content'
  | 'learning'
  | 'glossary'
  | 'presentation'
  | 'prototype';

export interface RouteDef {
  title: string;
  kind: RouteKind;
  key: string;
}
