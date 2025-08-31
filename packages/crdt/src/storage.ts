import * as Y from 'yjs';
import { CRDTStorage } from './types';

export class IndexedDBStorage implements CRDTStorage {
  private dbName: string;
  private version: number = 1;

  constructor(dbName: string = 'azrael-crdt') {
    this.dbName = dbName;
  }

  async saveDocument(documentId: string, doc: Y.Doc): Promise<void> {
    try {
      const db = await this.openDB();
      const tx = db.transaction(['documents'], 'readwrite');
      const store = tx.objectStore('documents');

      // Convert Y.Doc to Uint8Array
      const state = Y.encodeStateAsUpdate(doc);
      
      await store.put({
        id: documentId,
        state: state,
        timestamp: Date.now()
      });

      await tx.done;
      console.log(`Saved document ${documentId} to IndexedDB`);
    } catch (error) {
      console.error('Failed to save document:', error);
      throw error;
    }
  }

  async loadDocument(documentId: string): Promise<Y.Doc | null> {
    try {
      const db = await this.openDB();
      const tx = db.transaction(['documents'], 'readonly');
      const store = tx.objectStore('documents');

      const result = await store.get(documentId);
      await tx.done;

      if (!result) {
        return null;
      }

      // Create new Y.Doc and apply state
      const doc = new Y.Doc();
      Y.applyUpdate(doc, result.state);

      console.log(`Loaded document ${documentId} from IndexedDB`);
      return doc;
    } catch (error) {
      console.error('Failed to load document:', error);
      throw error;
    }
  }

  async deleteDocument(documentId: string): Promise<void> {
    try {
      const db = await this.openDB();
      const tx = db.transaction(['documents'], 'readwrite');
      const store = tx.objectStore('documents');

      await store.delete(documentId);
      await tx.done;

      console.log(`Deleted document ${documentId} from IndexedDB`);
    } catch (error) {
      console.error('Failed to delete document:', error);
      throw error;
    }
  }

  async listDocuments(): Promise<string[]> {
    try {
      const db = await this.openDB();
      const tx = db.transaction(['documents'], 'readonly');
      const store = tx.objectStore('documents');

      const keys = await store.getAllKeys();
      await tx.done;

      return keys as string[];
    } catch (error) {
      console.error('Failed to list documents:', error);
      throw error;
    }
  }

  private async openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create object store for documents
        if (!db.objectStoreNames.contains('documents')) {
          const store = db.createObjectStore('documents', { keyPath: 'id' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }
}

export class MemoryStorage implements CRDTStorage {
  private documents = new Map<string, Uint8Array>();

  async saveDocument(documentId: string, doc: Y.Doc): Promise<void> {
    const state = Y.encodeStateAsUpdate(doc);
    this.documents.set(documentId, state);
    console.log(`Saved document ${documentId} to memory`);
  }

  async loadDocument(documentId: string): Promise<Y.Doc | null> {
    const state = this.documents.get(documentId);
    if (!state) {
      return null;
    }

    const doc = new Y.Doc();
    Y.applyUpdate(doc, state);
    console.log(`Loaded document ${documentId} from memory`);
    return doc;
  }

  async deleteDocument(documentId: string): Promise<void> {
    this.documents.delete(documentId);
    console.log(`Deleted document ${documentId} from memory`);
  }

  async listDocuments(): Promise<string[]> {
    return Array.from(this.documents.keys());
  }
}
