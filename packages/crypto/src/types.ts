export interface KeyDerivationParams {
  /** Time cost (iterations) */
  t: number;
  /** Memory cost (in KiB) */
  m: number;
  /** Parallelism */
  p: number;
  /** Output key length in bytes */
  dkLen: number;
}

export interface EncryptedData {
  /** Nonce used for encryption */
  nonce: Uint8Array;
  /** Encrypted data */
  ciphertext: Uint8Array;
  /** Authentication tag */
  tag: Uint8Array;
}

export interface WrappedKey {
  /** Wrapped key data */
  data: Uint8Array;
  /** Version for future compatibility */
  version: number;
}

export interface VaultKeys {
  /** Master key derived from passphrase */
  masterKey: Uint8Array;
  /** Device-specific salt */
  deviceSalt: Uint8Array;
  /** Vault metadata */
  vaultId: string;
}

export interface DocumentKey {
  /** Document-specific encryption key */
  key: Uint8Array;
  /** Document ID */
  documentId: string;
  /** Creation timestamp */
  createdAt: number;
}

export type EncryptionAlgorithm = 'xchacha20-poly1305' | 'aes-256-gcm';
export type KeyDerivationAlgorithm = 'argon2id' | 'pbkdf2';
