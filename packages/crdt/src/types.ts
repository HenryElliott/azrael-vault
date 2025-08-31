import * as Y from 'yjs';

export interface CRDTDocument {
  id: string;
  doc: Y.Doc;
  text: Y.Text;
  metadata: Y.Map<any>;
  tags: Y.Array<string>;
  createdAt: number;
  updatedAt: number;
}

export interface AwarenessState {
  user: {
    id: string;
    name: string;
    color: string;
    avatar?: string;
  };
  cursor?: {
    x: number;
    y: number;
    selection?: {
      anchor: number;
      head: number;
    };
  };
  presence: 'active' | 'idle' | 'away';
  lastSeen: number;
}

export interface SyncProvider {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;
  onConnect(callback: () => void): void;
  onDisconnect(callback: () => void): void;
  onSync(callback: () => void): void;
}

export interface CRDTStorage {
  saveDocument(documentId: string, doc: Y.Doc): Promise<void>;
  loadDocument(documentId: string): Promise<Y.Doc | null>;
  deleteDocument(documentId: string): Promise<void>;
  listDocuments(): Promise<string[]>;
}

export interface CollaborationConfig {
  documentId: string;
  userId: string;
  userName: string;
  userColor?: string;
  brokerUrl?: string;
  enableAwareness?: boolean;
  enablePersistence?: boolean;
}

export interface DocumentChange {
  type: 'insert' | 'delete' | 'format';
  position: number;
  length: number;
  content?: string;
  format?: Record<string, any>;
  userId: string;
  timestamp: number;
}

export interface SyncStats {
  connectedPeers: number;
  lastSync: number;
  pendingChanges: number;
  documentSize: number;
  awarenessUsers: number;
}

export interface CRDTError {
  code: string;
  message: string;
  details?: any;
}

export type CRDTErrorHandler = (error: CRDTError) => void;
export type DocumentChangeHandler = (changes: DocumentChange[]) => void;
export type AwarenessChangeHandler = (states: Map<number, AwarenessState>) => void;
