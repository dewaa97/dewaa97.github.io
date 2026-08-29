export type ArticleCategory =
  | 'web-frontend'
  | 'mobile'
  | 'backend'
  | 'testing'
  | 'devops';

export type ArticleType = 'comparison' | 'note' | 'experiment' | 'article';

export type ArticleStatus = 'draft' | 'published';

export interface Article {
  id: string;
  title: string;
  slug?: string;
  category: ArticleCategory | string;
  type: ArticleType | string;
  status: ArticleStatus | string;
  summary: string;
  tags: string[];
  content: string;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ArticleInput {
  title: string;
  category: string;
  type: string;
  summary: string;
  tags: string[];
  content: string;
}
