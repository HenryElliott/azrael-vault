import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { StorageAdapter, StorageStats } from './types';

interface AzraelVaultDB extends DBSchema {
  vault: {
    key: string;
    value: Uint8Array;
  };
  documents: {
    key: string;
    value: Uint8Array;
  };
  blobs: {
    key: string;
    value: Uint8Array;
  };
  metadata: {
    key: string;
    value: Uint8Array;
  };
}

export class IndexedDBAdapter implements StorageAdapter {
  private db: IDBPDatabase<AzraelVaultDB> | null = null;
  private dbName: string;
  private version: number = 1;

  constructor(dbName: string = 'azrael-vault') {
    this.dbName = dbName;
  }

  async init(): Promise<void> {
    this.db = await openDB<AzraelVaultDB>(this.dbName, this.version, {
      upgrade(db) {
        // Create object stores
        if (!db.objectStoreNames.contains('vault')) {
          db.createObjectStore('vault');
        }
        if (!db.objectStoreNames.contains('documents')) {
          db.createObjectStore('documents');
        }
        if (!db.objectStoreNames.contains('blobs')) {
          db.createObjectStore('blobs');
        }
        if (!db.objectStoreNames.contains('metadata')) {
          db.createObjectStore('metadata');
        }
      },
    });
  }

  async isAvailable(): Promise<boolean> {
    try {
      if (!this.db) {
        await this.init();
      }
      return true;
    } catch (error) {
      console.error('IndexedDB not available:', error);
      return false;
    }
  }

  async getStats(): Promise<StorageStats> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const tx = this.db.transaction(['vault', 'documents', 'blobs'], 'readonly');
    const vaultStore = tx.objectStore('vault');
    const documentsStore = tx.objectStore('documents');
    const blobsStore = tx.objectStore('blobs');

    // Count documents
    const documentCount = await documentsStore.count();

    // Count blobs
    const blobCount = await blobsStore.count();

    // Calculate total size
    let totalSize = 0;

    // Get vault size
    const vaultData = await vaultStore.get('vault.json');
    if (vaultData) {
      totalSize += vaultData.length;
    }

    // Get documents size
    const documents = await documentsStore.getAll();
    documents.forEach(doc => {
      totalSize += doc.length;
    });

    // Get blobs size
    const blobs = await blobsStore.getAll();
    blobs.forEach(blob => {
      totalSize += blob.length;
    });

    // Estimate available space (IndexedDB doesn't provide this directly)
    const availableSpace = 50 * 1024 * 1024 * 1024; // Assume 50GB limit

    return {
      totalSize,
      documentCount,
      blobCount,
      availableSpace
    };
  }

  async clear(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const tx = this.db.transaction(['vault', 'documents', 'blobs', 'metadata'], 'readwrite');
    
    await tx.objectStore('vault').clear();
    await tx.objectStore('documents').clear();
    await tx.objectStore('blobs').clear();
    await tx.objectStore('metadata').clear();
    
    await tx.done;
  }

  // Vault operations
  async saveVaultFile(data: Uint8Array): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    await this.db.put('vault', data, 'vault.json');
  }

  async loadVaultFile(): Promise<Uint8Array | null> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return await this.db.get('vault', 'vault.json') || null;
  }

  async saveVaultMetadata(data: Uint8Array): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    await this.db.put('metadata', data, 'vault.meta');
  }

  async loadVaultMetadata(): Promise<Uint8Array | null> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return await this.db.get('metadata', 'vault.meta') || null;
  }

  // Document operations
  async saveDocument(documentId: string, data: Uint8Array): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    await this.db.put('documents', data, `docs/${documentId}.bin`);
  }

  async loadDocument(documentId: string): Promise<Uint8Array | null> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return await this.db.get('documents', `docs/${documentId}.bin`) || null;
  }

  async saveDocumentMetadata(documentId: string, data: Uint8Array): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    await this.db.put('metadata', data, `docs/${documentId}.meta`);
  }

  async loadDocumentMetadata(documentId: string): Promise<Uint8Array | null> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return await this.db.get('metadata', `docs/${documentId}.meta`) || null;
  }

  async listDocuments(): Promise<string[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const documents = await this.db.getAllKeys('documents');
    return documents
      .filter(key => key.startsWith('docs/') && key.endsWith('.bin'))
      .map(key => key.replace('docs/', '').replace('.bin', ''));
  }

  async deleteDocument(documentId: string): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    await this.db.delete('documents', `docs/${documentId}.bin`);
    await this.db.delete('metadata', `docs/${documentId}.meta`);
  }

  // Blob operations
  async saveBlob(blobId: string, data: Uint8Array): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    await this.db.put('blobs', data, `blobs/${blobId}.bin`);
  }

  async loadBlob(blobId: string): Promise<Uint8Array | null> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return await this.db.get('blobs', `blobs/${blobId}.bin`) || null;
  }

  async saveBlobMetadata(blobId: string, data: Uint8Array): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    await this.db.put('metadata', data, `blobs/${blobId}.meta`);
  }

  async loadBlobMetadata(blobId: string): Promise<Uint8Array | null> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return await this.db.get('metadata', `blobs/${blobId}.meta`) || null;
  }

  async listBlobs(): Promise<string[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const blobs = await this.db.getAllKeys('blobs');
    return blobs
      .filter(key => key.startsWith('blobs/') && key.endsWith('.bin'))
      .map(key => key.replace('blobs/', '').replace('.bin', ''));
  }

  async deleteBlob(blobId: string): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    await this.db.delete('blobs', `blobs/${blobId}.bin`);
    await this.db.delete('metadata', `blobs/${blobId}.meta`);
  }

  // Utility methods
  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  async backup(): Promise<Uint8Array> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const backup: any = {
      version: this.version,
      timestamp: Date.now(),
      vault: {},
      documents: {},
      blobs: {},
      metadata: {}
    };

    // Backup vault data
    const vaultData = await this.loadVaultFile();
    if (vaultData) {
      backup.vault['vault.json'] = Array.from(vaultData);
    }

    const vaultMeta = await this.loadVaultMetadata();
    if (vaultMeta) {
      backup.metadata['vault.meta'] = Array.from(vaultMeta);
    }

    // Backup documents
    const documentIds = await this.listDocuments();
    for (const docId of documentIds) {
      const docData = await this.loadDocument(docId);
      const docMeta = await this.loadDocumentMetadata(docId);
      
      if (docData) {
        backup.documents[`docs/${docId}.bin`] = Array.from(docData);
      }
      if (docMeta) {
        backup.metadata[`docs/${docId}.meta`] = Array.from(docMeta);
      }
    }

    // Backup blobs
    const blobIds = await this.listBlobs();
    for (const blobId of blobIds) {
      const blobData = await this.loadBlob(blobId);
      const blobMeta = await this.loadBlobMetadata(blobId);
      
      if (blobData) {
        backup.blobs[`blobs/${blobId}.bin`] = Array.from(blobData);
      }
      if (blobMeta) {
        backup.metadata[`blobs/${blobId}.meta`] = Array.from(blobMeta);
      }
    }

    return new TextEncoder().encode(JSON.stringify(backup));
  }

  async restore(backupData: Uint8Array): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const backup = JSON.parse(new TextDecoder().decode(backupData));

    // Clear existing data
    await this.clear();

    // Restore vault data
    if (backup.vault['vault.json']) {
      await this.saveVaultFile(new Uint8Array(backup.vault['vault.json']));
    }

    if (backup.metadata['vault.meta']) {
      await this.saveVaultMetadata(new Uint8Array(backup.metadata['vault.meta']));
    }

    // Restore documents
    for (const [key, data] of Object.entries(backup.documents)) {
      await this.db!.put('documents', new Uint8Array(data as number[]), key);
    }

    // Restore blobs
    for (const [key, data] of Object.entries(backup.blobs)) {
      await this.db!.put('blobs', new Uint8Array(data as number[]), key);
    }

    // Restore metadata
    for (const [key, data] of Object.entries(backup.metadata)) {
      if (key !== 'vault.meta') { // Already restored
        await this.db!.put('metadata', new Uint8Array(data as number[]), key);
      }
    }
  }
}
