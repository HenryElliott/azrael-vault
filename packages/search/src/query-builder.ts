import { SearchQuery } from './types';

export class QueryBuilder {
  private query: Partial<SearchQuery> = {};

  /**
   * Set search text
   */
  text(text: string): QueryBuilder {
    this.query.text = text;
    return this;
  }

  /**
   * Add tag filter
   */
  tag(tag: string): QueryBuilder {
    if (!this.query.filters) {
      this.query.filters = {};
    }
    if (!this.query.filters.tags) {
      this.query.filters.tags = [];
    }
    this.query.filters.tags.push(tag);
    return this;
  }

  /**
   * Add multiple tag filters
   */
  tags(tags: string[]): QueryBuilder {
    if (!this.query.filters) {
      this.query.filters = {};
    }
    this.query.filters.tags = tags;
    return this;
  }

  /**
   * Add type filter
   */
  type(type: string): QueryBuilder {
    if (!this.query.filters) {
      this.query.filters = {};
    }
    if (!this.query.filters.type) {
      this.query.filters.type = [];
    }
    this.query.filters.type.push(type);
    return this;
  }

  /**
   * Add multiple type filters
   */
  types(types: string[]): QueryBuilder {
    if (!this.query.filters) {
      this.query.filters = {};
    }
    this.query.filters.type = types;
    return this;
  }

  /**
   * Add date range filter
   */
  dateRange(start: number, end: number): QueryBuilder {
    if (!this.query.filters) {
      this.query.filters = {};
    }
    this.query.filters.dateRange = { start, end };
    return this;
  }

  /**
   * Set sort order
   */
  sortBy(sortBy: 'relevance' | 'date' | 'title'): QueryBuilder {
    this.query.sortBy = sortBy;
    return this;
  }

  /**
   * Set sort direction
   */
  sortOrder(sortOrder: 'asc' | 'desc'): QueryBuilder {
    this.query.sortOrder = sortOrder;
    return this;
  }

  /**
   * Set result limit
   */
  limit(limit: number): QueryBuilder {
    this.query.limit = limit;
    return this;
  }

  /**
   * Set result offset
   */
  offset(offset: number): QueryBuilder {
    this.query.offset = offset;
    return this;
  }

  /**
   * Build the final query
   */
  build(): SearchQuery {
    if (!this.query.text) {
      throw new Error('Search text is required');
    }

    return {
      text: this.query.text,
      filters: this.query.filters,
      sortBy: this.query.sortBy || 'relevance',
      sortOrder: this.query.sortOrder || 'desc',
      limit: this.query.limit || 20,
      offset: this.query.offset || 0
    };
  }

  /**
   * Reset the query builder
   */
  reset(): QueryBuilder {
    this.query = {};
    return this;
  }

  /**
   * Create a query from a simple text search
   */
  static fromText(text: string): SearchQuery {
    return {
      text,
      sortBy: 'relevance',
      sortOrder: 'desc',
      limit: 20,
      offset: 0
    };
  }

  /**
   * Create a query for recent documents
   */
  static recent(limit: number = 10): SearchQuery {
    return {
      text: '',
      sortBy: 'date',
      sortOrder: 'desc',
      limit,
      offset: 0
    };
  }

  /**
   * Create a query for documents by tag
   */
  static byTag(tag: string, limit: number = 20): SearchQuery {
    return {
      text: '',
      filters: {
        tags: [tag]
      },
      sortBy: 'date',
      sortOrder: 'desc',
      limit,
      offset: 0
    };
  }

  /**
   * Create a query for documents by type
   */
  static byType(type: string, limit: number = 20): SearchQuery {
    return {
      text: '',
      filters: {
        type: [type]
      },
      sortBy: 'date',
      sortOrder: 'desc',
      limit,
      offset: 0
    };
  }
}
