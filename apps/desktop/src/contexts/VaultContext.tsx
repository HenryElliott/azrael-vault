import React, { createContext, useContext, useReducer, ReactNode } from 'react';

interface VaultState {
  isUnlocked: boolean;
  vaultId: string | null;
  vaultName: string | null;
  deviceId: string | null;
  lastSyncAt: number | null;
  documents: Document[];
  tags: string[];
  searchQuery: string;
  selectedDocumentId: string | null;
}

interface Document {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  type: 'note' | 'document' | 'image' | 'audio' | 'video';
}

type VaultAction =
  | { type: 'UNLOCK_VAULT'; payload: { vaultId: string; vaultName: string; deviceId: string } }
  | { type: 'LOCK_VAULT' }
  | { type: 'ADD_DOCUMENT'; payload: Document }
  | { type: 'UPDATE_DOCUMENT'; payload: { id: string; updates: Partial<Document> } }
  | { type: 'DELETE_DOCUMENT'; payload: { id: string } }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SELECT_DOCUMENT'; payload: string | null }
  | { type: 'SYNC_COMPLETE'; payload: { lastSyncAt: number } };

const initialState: VaultState = {
  isUnlocked: false,
  vaultId: null,
  vaultName: null,
  deviceId: null,
  lastSyncAt: null,
  documents: [],
  tags: [],
  searchQuery: '',
  selectedDocumentId: null,
};

function vaultReducer(state: VaultState, action: VaultAction): VaultState {
  switch (action.type) {
    case 'UNLOCK_VAULT':
      return {
        ...state,
        isUnlocked: true,
        vaultId: action.payload.vaultId,
        vaultName: action.payload.vaultName,
        deviceId: action.payload.deviceId,
      };
    case 'LOCK_VAULT':
      return {
        ...initialState,
      };
    case 'ADD_DOCUMENT':
      return {
        ...state,
        documents: [...state.documents, action.payload],
        tags: [...new Set([...state.tags, ...action.payload.tags])],
      };
    case 'UPDATE_DOCUMENT':
      return {
        ...state,
        documents: state.documents.map(doc =>
          doc.id === action.payload.id
            ? { ...doc, ...action.payload.updates, updatedAt: Date.now() }
            : doc
        ),
      };
    case 'DELETE_DOCUMENT':
      return {
        ...state,
        documents: state.documents.filter(doc => doc.id !== action.payload.id),
        selectedDocumentId: state.selectedDocumentId === action.payload.id ? null : state.selectedDocumentId,
      };
    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.payload,
      };
    case 'SELECT_DOCUMENT':
      return {
        ...state,
        selectedDocumentId: action.payload,
      };
    case 'SYNC_COMPLETE':
      return {
        ...state,
        lastSyncAt: action.payload.lastSyncAt,
      };
    default:
      return state;
  }
}

interface VaultContextType {
  state: VaultState;
  dispatch: React.Dispatch<VaultAction>;
  unlockVault: (vaultId: string, vaultName: string, deviceId: string) => void;
  lockVault: () => void;
  addDocument: (document: Omit<Document, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDocument: (id: string, updates: Partial<Document>) => void;
  deleteDocument: (id: string) => void;
  setSearchQuery: (query: string) => void;
  selectDocument: (id: string | null) => void;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(vaultReducer, initialState);

  const unlockVault = (vaultId: string, vaultName: string, deviceId: string) => {
    dispatch({ type: 'UNLOCK_VAULT', payload: { vaultId, vaultName, deviceId } });
  };

  const lockVault = () => {
    dispatch({ type: 'LOCK_VAULT' });
  };

  const addDocument = (document: Omit<Document, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newDocument: Document = {
      ...document,
      id: Math.random().toString(36).substring(2) + Date.now().toString(36),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    dispatch({ type: 'ADD_DOCUMENT', payload: newDocument });
  };

  const updateDocument = (id: string, updates: Partial<Document>) => {
    dispatch({ type: 'UPDATE_DOCUMENT', payload: { id, updates } });
  };

  const deleteDocument = (id: string) => {
    dispatch({ type: 'DELETE_DOCUMENT', payload: { id } });
  };

  const setSearchQuery = (query: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  };

  const selectDocument = (id: string | null) => {
    dispatch({ type: 'SELECT_DOCUMENT', payload: id });
  };

  const value: VaultContextType = {
    state,
    dispatch,
    unlockVault,
    lockVault,
    addDocument,
    updateDocument,
    deleteDocument,
    setSearchQuery,
    selectDocument,
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const context = useContext(VaultContext);
  if (context === undefined) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return context;
}
