import { SearchDocument, SearchEngine } from './search-engine';

export class DocumentIndexer {
  private searchEngine: SearchEngine;
  private indexingQueue: SearchDocument[] = [];
  private isIndexing: boolean = false;

  constructor(searchEngine: SearchEngine) {
    this.searchEngine = searchEngine;
  }

  /**
   * Add document to indexing queue
   */
  async queueDocument(document: SearchDocument): Promise<void> {
    this.indexingQueue.push(document);
    
    if (!this.isIndexing) {
      this.processQueue();
    }
  }

  /**
   * Index multiple documents
   */
  async indexDocuments(documents: SearchDocument[]): Promise<void> {
    console.log(`Indexing ${documents.length} documents...`);
    
    for (const document of documents) {
      try {
        await this.searchEngine.indexDocument(document);
      } catch (error) {
        console.error(`Failed to index document ${document.id}:`, error);
      }
    }
    
    console.log('Document indexing completed');
  }

  /**
   * Remove document from index
   */
  async removeDocument(documentId: string): Promise<void> {
    try {
      await this.searchEngine.removeDocument(documentId);
      console.log(`Removed document ${documentId} from index`);
    } catch (error) {
      console.error(`Failed to remove document ${documentId}:`, error);
    }
  }

  /**
   * Update document in index
   */
  async updateDocument(document: SearchDocument): Promise<void> {
    try {
      // Remove old version and add new version
      await this.searchEngine.removeDocument(document.id);
      await this.searchEngine.indexDocument(document);
      console.log(`Updated document ${document.id} in index`);
    } catch (error) {
      console.error(`Failed to update document ${document.id}:`, error);
    }
  }

  /**
   * Process the indexing queue
   */
  private async processQueue(): Promise<void> {
    if (this.isIndexing || this.indexingQueue.length === 0) {
      return;
    }

    this.isIndexing = true;
    console.log(`Processing ${this.indexingQueue.length} documents in queue`);

    while (this.indexingQueue.length > 0) {
      const document = this.indexingQueue.shift()!;
      
      try {
        await this.searchEngine.indexDocument(document);
      } catch (error) {
        console.error(`Failed to index document ${document.id}:`, error);
      }
    }

    this.isIndexing = false;
    console.log('Indexing queue processed');
  }

  /**
   * Get indexing status
   */
  getIndexingStatus(): { isIndexing: boolean; queueLength: number } {
    return {
      isIndexing: this.isIndexing,
      queueLength: this.indexingQueue.length
    };
  }

  /**
   * Clear the indexing queue
   */
  clearQueue(): void {
    this.indexingQueue = [];
    console.log('Indexing queue cleared');
  }
}
