import * as Y from 'yjs';
import { 
  CRDTDocument, 
  CollaborationConfig, 
  DocumentChange, 
  DocumentChangeHandler,
  CRDTError,
  CRDTErrorHandler 
} from './types';

export class DocumentSync {
  private documents = new Map<string, CRDTDocument>();
  private changeHandlers = new Map<string, DocumentChangeHandler[]>();
  private errorHandlers = new Map<string, CRDTErrorHandler[]>();
  private config: CollaborationConfig;

  constructor(config: CollaborationConfig) {
    this.config = config;
  }

  /**
   * Create or load a collaborative document
   */
  async createDocument(documentId: string, initialContent?: string): Promise<CRDTDocument> {
    if (this.documents.has(documentId)) {
      return this.documents.get(documentId)!;
    }

    const doc = new Y.Doc();
    const text = doc.getText('content');
    const metadata = doc.getMap('metadata');
    const tags = doc.getArray('tags');

    // Set initial content if provided
    if (initialContent) {
      text.insert(0, initialContent);
    }

    // Set metadata
    metadata.set('createdAt', Date.now());
    metadata.set('updatedAt', Date.now());
    metadata.set('createdBy', this.config.userId);
    metadata.set('title', 'Untitled Document');

    const crdtDoc: CRDTDocument = {
      id: documentId,
      doc,
      text,
      metadata,
      tags,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    this.documents.set(documentId, crdtDoc);

    // Set up change tracking
    this.setupChangeTracking(crdtDoc);

    return crdtDoc;
  }

  /**
   * Get an existing document
   */
  getDocument(documentId: string): CRDTDocument | null {
    return this.documents.get(documentId) || null;
  }

  /**
   * Update document content
   */
  updateDocument(documentId: string, content: string): void {
    const doc = this.getDocument(documentId);
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    // Clear existing content and insert new content
    doc.text.delete(0, doc.text.length);
    doc.text.insert(0, content);
    
    // Update metadata
    doc.metadata.set('updatedAt', Date.now());
    doc.updatedAt = Date.now();
  }

  /**
   * Update document metadata
   */
  updateMetadata(documentId: string, updates: Record<string, any>): void {
    const doc = this.getDocument(documentId);
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    Object.entries(updates).forEach(([key, value]) => {
      doc.metadata.set(key, value);
    });

    doc.metadata.set('updatedAt', Date.now());
    doc.updatedAt = Date.now();
  }

  /**
   * Add tags to document
   */
  addTags(documentId: string, tags: string[]): void {
    const doc = this.getDocument(documentId);
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    tags.forEach(tag => {
      if (!doc.tags.includes(tag)) {
        doc.tags.push([tag]);
      }
    });

    doc.metadata.set('updatedAt', Date.now());
    doc.updatedAt = Date.now();
  }

  /**
   * Remove tags from document
   */
  removeTags(documentId: string, tags: string[]): void {
    const doc = this.getDocument(documentId);
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    tags.forEach(tag => {
      const index = doc.tags.indexOf(tag);
      if (index !== -1) {
        doc.tags.delete(index, 1);
      }
    });

    doc.metadata.set('updatedAt', Date.now());
    doc.updatedAt = Date.now();
  }

  /**
   * Get document content as string
   */
  getDocumentContent(documentId: string): string {
    const doc = this.getDocument(documentId);
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    return doc.text.toString();
  }

  /**
   * Get document metadata
   */
  getDocumentMetadata(documentId: string): Record<string, any> {
    const doc = this.getDocument(documentId);
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    return doc.metadata.toJSON();
  }

  /**
   * Get document tags
   */
  getDocumentTags(documentId: string): string[] {
    const doc = this.getDocument(documentId);
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    return doc.tags.toArray();
  }

  /**
   * Subscribe to document changes
   */
  onDocumentChange(documentId: string, handler: DocumentChangeHandler): () => void {
    if (!this.changeHandlers.has(documentId)) {
      this.changeHandlers.set(documentId, []);
    }

    this.changeHandlers.get(documentId)!.push(handler);

    // Return unsubscribe function
    return () => {
      const handlers = this.changeHandlers.get(documentId);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index !== -1) {
          handlers.splice(index, 1);
        }
      }
    };
  }

  /**
   * Subscribe to errors
   */
  onError(documentId: string, handler: CRDTErrorHandler): () => void {
    if (!this.errorHandlers.has(documentId)) {
      this.errorHandlers.set(documentId, []);
    }

    this.errorHandlers.get(documentId)!.push(handler);

    // Return unsubscribe function
    return () => {
      const handlers = this.errorHandlers.get(documentId);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index !== -1) {
          handlers.splice(index, 1);
        }
      }
    };
  }

  /**
   * Get all documents
   */
  getAllDocuments(): CRDTDocument[] {
    return Array.from(this.documents.values());
  }

  /**
   * Delete a document
   */
  deleteDocument(documentId: string): void {
    const doc = this.getDocument(documentId);
    if (doc) {
      doc.doc.destroy();
      this.documents.delete(documentId);
      this.changeHandlers.delete(documentId);
      this.errorHandlers.delete(documentId);
    }
  }

  /**
   * Export document as JSON
   */
  exportDocument(documentId: string): any {
    const doc = this.getDocument(documentId);
    if (!doc) {
      throw new Error(`Document ${documentId} not found`);
    }

    return {
      id: doc.id,
      content: doc.text.toString(),
      metadata: doc.metadata.toJSON(),
      tags: doc.tags.toArray(),
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt
    };
  }

  /**
   * Import document from JSON
   */
  async importDocument(data: any): Promise<CRDTDocument> {
    const doc = await this.createDocument(data.id, data.content);
    
    // Set metadata
    Object.entries(data.metadata || {}).forEach(([key, value]) => {
      doc.metadata.set(key, value);
    });

    // Set tags
    if (data.tags && Array.isArray(data.tags)) {
      data.tags.forEach((tag: string) => {
        if (!doc.tags.includes(tag)) {
          doc.tags.push([tag]);
        }
      });
    }

    // Set timestamps
    if (data.createdAt) {
      doc.createdAt = data.createdAt;
      doc.metadata.set('createdAt', data.createdAt);
    }
    if (data.updatedAt) {
      doc.updatedAt = data.updatedAt;
      doc.metadata.set('updatedAt', data.updatedAt);
    }

    return doc;
  }

  /**
   * Get sync statistics
   */
  getSyncStats(documentId: string): any {
    const doc = this.getDocument(documentId);
    if (!doc) {
      return null;
    }

    return {
      documentSize: doc.text.length,
      lastUpdate: doc.updatedAt,
      tagsCount: doc.tags.length,
      metadataKeys: Object.keys(doc.metadata.toJSON()).length
    };
  }

  private setupChangeTracking(doc: CRDTDocument): void {
    // Track text changes
    doc.text.observe(event => {
      const changes: DocumentChange[] = [];
      
      event.changes.delta.forEach(delta => {
        if (delta.insert) {
          changes.push({
            type: 'insert',
            position: delta.retain || 0,
            length: delta.insert.length,
            content: delta.insert,
            userId: this.config.userId,
            timestamp: Date.now()
          });
        } else if (delta.delete) {
          changes.push({
            type: 'delete',
            position: delta.retain || 0,
            length: delta.delete,
            userId: this.config.userId,
            timestamp: Date.now()
          });
        }
      });

      if (changes.length > 0) {
        this.notifyChangeHandlers(doc.id, changes);
      }

      // Update timestamp
      doc.updatedAt = Date.now();
      doc.metadata.set('updatedAt', doc.updatedAt);
    });

    // Track metadata changes
    doc.metadata.observe(event => {
      // Notify about metadata changes
      this.notifyChangeHandlers(doc.id, [{
        type: 'format',
        position: 0,
        length: 0,
        format: event.changes.keys,
        userId: this.config.userId,
        timestamp: Date.now()
      }]);
    });
  }

  private notifyChangeHandlers(documentId: string, changes: DocumentChange[]): void {
    const handlers = this.changeHandlers.get(documentId);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(changes);
        } catch (error) {
          this.notifyErrorHandlers(documentId, {
            code: 'CHANGE_HANDLER_ERROR',
            message: 'Error in change handler',
            details: error
          });
        }
      });
    }
  }

  private notifyErrorHandlers(documentId: string, error: CRDTError): void {
    const handlers = this.errorHandlers.get(documentId);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(error);
        } catch (handlerError) {
          console.error('Error in error handler:', handlerError);
        }
      });
    }
  }
}
