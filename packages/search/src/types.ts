export interface SearchDocument {
  id: string;
  title: string;
  content: string;
  tags: string[];
  type: 'note' | 'document' | 'image' | 'audio' | 'video';
  createdAt: number;
  updatedAt: number;
  metadata: Record<string, any>;
}

export interface SearchResult {
  id: string;
  score: number;
  highlights: {
    field: string;
    snippets: string[];
  }[];
  document: SearchDocument;
}

export interface SearchQuery {
  text: string;
  filters?: {
    tags?: string[];
    type?: string[];
    dateRange?: {
      start: number;
      end: number;
    };
  };
  sortBy?: 'relevance' | 'date' | 'title';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface SearchIndex {
  id: string;
  name: string;
  documentCount: number;
  size: number;
  lastUpdated: number;
  schema: IndexSchema;
}

export interface IndexSchema {
  fields: {
    title: { type: 'text'; indexed: boolean; stored: boolean };
    content: { type: 'text'; indexed: boolean; stored: boolean };
    tags: { type: 'text'; indexed: boolean; stored: boolean };
    type: { type: 'keyword'; indexed: boolean; stored: boolean };
    createdAt: { type: 'date'; indexed: boolean; stored: boolean };
    updatedAt: { type: 'date'; indexed: boolean; stored: boolean };
  };
}

export interface SearchStats {
  totalDocuments: number;
  totalSize: number;
  lastIndexed: number;
  averageDocumentSize: number;
  indexHealth: 'good' | 'warning' | 'error';
}

export interface SearchError {
  code: string;
  message: string;
  details?: any;
}

export type SearchErrorHandler = (error: SearchError) => void;
