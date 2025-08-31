export interface StorageAdapter {
  /** Initialize the storage backend */
  init(): Promise<void>;
  
  /** Check if storage is available */
  isAvailable(): Promise<boolean>;
  
  /** Get storage usage statistics */
  getStats(): Promise<StorageStats>;
  
  /** Clear all data */
  clear(): Promise<void>;
}

export interface StorageStats {
  /** Total size in bytes */
  totalSize: number;
  /** Number of documents */
  documentCount: number;
  /** Number of blobs */
  blobCount: number;
  /** Available space in bytes */
  availableSpace: number;
}

export interface DocumentMetadata {
  /** Unique document ID */
  id: string;
  /** Document title */
  title: string;
  /** Document tags */
  tags: string[];
  /** Creation timestamp */
  createdAt: number;
  /** Last modified timestamp */
  updatedAt: number;
  /** Document type */
  type: 'note' | 'document' | 'image' | 'audio' | 'video';
  /** Document size in bytes */
  size: number;
  /** Backlinks to other documents */
  backlinks: string[];
  /** Document checksum */
  checksum: string;
}

export interface VaultMetadata {
  /** Vault ID */
  id: string;
  /** Vault name */
  name: string;
  /** Vault version */
  version: string;
  /** Creation timestamp */
  createdAt: number;
  /** Last sync timestamp */
  lastSyncAt: number;
  /** Device list */
  devices: DeviceInfo[];
  /** Feature flags */
  features: Record<string, boolean>;
}

export interface DeviceInfo {
  /** Device ID */
  id: string;
  /** Device name */
  name: string;
  /** Device type */
  type: 'desktop' | 'web' | 'mobile';
  /** Last seen timestamp */
  lastSeen: number;
  /** Device capabilities */
  capabilities: string[];
}

export interface BlobMetadata {
  /** Blob ID (content hash) */
  id: string;
  /** Original filename */
  filename: string;
  /** MIME type */
  mimeType: string;
  /** File size in bytes */
  size: number;
  /** Creation timestamp */
  createdAt: number;
  /** Associated document IDs */
  documentIds: string[];
  /** Checksum */
  checksum: string;
}

export interface StorageOptions {
  /** Storage backend type */
  type: 'indexeddb' | 'filesystem' | 'memory';
  /** Database name */
  dbName?: string;
  /** Storage path (for filesystem) */
  path?: string;
  /** Maximum storage size in bytes */
  maxSize?: number;
  /** Enable compression */
  compression?: boolean;
}

export interface QueryOptions {
  /** Search query */
  query?: string;
  /** Filter by tags */
  tags?: string[];
  /** Filter by type */
  type?: string;
  /** Date range */
  dateRange?: {
    start: number;
    end: number;
  };
  /** Sort order */
  sortBy?: 'title' | 'createdAt' | 'updatedAt' | 'size';
  /** Sort direction */
  sortOrder?: 'asc' | 'desc';
  /** Pagination */
  limit?: number;
  /** Pagination offset */
  offset?: number;
}

export interface SearchResult {
  /** Document ID */
  id: string;
  /** Relevance score */
  score: number;
  /** Matched fields */
  matches: {
    field: string;
    snippet: string;
  }[];
}
