import { xchacha20poly1305 } from '@noble/ciphers/chacha';
import { randomBytes } from '@noble/ciphers/webcrypto';
import type { WrappedKey } from './types';

const WRAPPED_KEY_VERSION = 1;

/**
 * Wrap a child key with a parent key using XChaCha20-Poly1305
 */
export function wrapKey(
  childKey: Uint8Array,
  parentKey: Uint8Array
): WrappedKey {
  if (childKey.length !== 32) {
    throw new Error('Child key must be 32 bytes (256 bits)');
  }
  
  if (parentKey.length !== 32) {
    throw new Error('Parent key must be 32 bytes (256 bits)');
  }

  const nonce = randomBytes(24); // XChaCha20 uses 24-byte nonce
  const cipher = xchacha20poly1305(parentKey, nonce);
  
  // Encrypt the child key
  const encrypted = cipher.encrypt(childKey);
  
  // Combine nonce and encrypted data
  const wrappedData = new Uint8Array(nonce.length + encrypted.length);
  wrappedData.set(nonce);
  wrappedData.set(encrypted, nonce.length);
  
  return {
    data: wrappedData,
    version: WRAPPED_KEY_VERSION
  };
}

/**
 * Unwrap a child key using the parent key
 */
export function unwrapKey(
  wrappedKey: WrappedKey,
  parentKey: Uint8Array
): Uint8Array {
  if (wrappedKey.version !== WRAPPED_KEY_VERSION) {
    throw new Error(`Unsupported wrapped key version: ${wrappedKey.version}`);
  }
  
  if (parentKey.length !== 32) {
    throw new Error('Parent key must be 32 bytes (256 bits)');
  }

  const data = wrappedKey.data;
  if (data.length < 24 + 16) { // nonce + min ciphertext + tag
    throw new Error('Invalid wrapped key data length');
  }

  // Extract nonce and ciphertext
  const nonce = data.slice(0, 24);
  const ciphertext = data.slice(24);
  
  const cipher = xchacha20poly1305(parentKey, nonce);
  
  try {
    return cipher.decrypt(ciphertext);
  } catch (error) {
    throw new Error('Failed to unwrap key: invalid parent key or corrupted data');
  }
}

/**
 * Generate a new document key
 */
export function generateDocumentKey(): Uint8Array {
  return randomBytes(32);
}

/**
 * Wrap a document key with the master key
 */
export function wrapDocumentKey(
  documentKey: Uint8Array,
  masterKey: Uint8Array
): WrappedKey {
  return wrapKey(documentKey, masterKey);
}

/**
 * Unwrap a document key using the master key
 */
export function unwrapDocumentKey(
  wrappedDocumentKey: WrappedKey,
  masterKey: Uint8Array
): Uint8Array {
  return unwrapKey(wrappedDocumentKey, masterKey);
}

/**
 * Create a share key for temporary access
 */
export function createShareKey(
  documentKey: Uint8Array,
  sharePassphrase: string,
  salt: Uint8Array
): WrappedKey {
  // Derive a temporary key from the share passphrase
  const tempKey = new Uint8Array(32);
  const encoder = new TextEncoder();
  const passphraseBytes = encoder.encode(sharePassphrase);
  
  // Simple key derivation for share keys (not as secure as Argon2id)
  // In production, use proper KDF here
  const hash = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    hash[i] = passphraseBytes[i % passphraseBytes.length] ^ salt[i % salt.length];
  }
  
  return wrapKey(documentKey, hash);
}
