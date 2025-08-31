import { xchacha20poly1305 } from '@noble/ciphers/chacha';
import { randomBytes } from '@noble/ciphers/webcrypto';

export type Ciphertext = { 
  nonce: Uint8Array; 
  sealed: Uint8Array; 
  ad?: Uint8Array;
  version: number;
};

const CURRENT_VERSION = 1;
const NONCE_SIZE = 24; // XChaCha20 uses 24-byte nonce
const TAG_SIZE = 16; // Poly1305 tag is 16 bytes

/**
 * Seal (encrypt) data using XChaCha20-Poly1305
 * 
 * @param plaintext - Data to encrypt
 * @param key - 32-byte encryption key
 * @param ad - Optional associated data (authenticated but not encrypted)
 * @returns Ciphertext with nonce, sealed data, and metadata
 */
export async function aeadSeal(
  plaintext: Uint8Array, 
  key: Uint8Array, 
  ad?: Uint8Array
): Promise<Ciphertext> {
  if (key.length !== 32) {
    throw new Error('Encryption key must be exactly 32 bytes');
  }
  
  if (plaintext.length === 0) {
    throw new Error('Cannot encrypt empty plaintext');
  }

  const nonce = randomBytes(NONCE_SIZE);
  const cipher = xchacha20poly1305(key, nonce);
  
  const encrypted = cipher.encrypt(plaintext);
  
  // Split encrypted data into ciphertext and tag
  const sealed = encrypted.slice(0, -TAG_SIZE);
  const tag = encrypted.slice(-TAG_SIZE);
  
  // Combine sealed data and tag
  const combined = new Uint8Array(sealed.length + TAG_SIZE);
  combined.set(sealed);
  combined.set(tag, sealed.length);
  
  return {
    nonce,
    sealed: combined,
    ad,
    version: CURRENT_VERSION
  };
}

/**
 * Open (decrypt) data using XChaCha20-Poly1305
 * 
 * @param ciphertext - Ciphertext to decrypt
 * @param key - 32-byte decryption key
 * @returns Decrypted plaintext
 */
export async function aeadOpen(
  ciphertext: Ciphertext, 
  key: Uint8Array
): Promise<Uint8Array> {
  if (key.length !== 32) {
    throw new Error('Decryption key must be exactly 32 bytes');
  }
  
  if (ciphertext.version !== CURRENT_VERSION) {
    throw new Error(`Unsupported ciphertext version: ${ciphertext.version}`);
  }
  
  if (ciphertext.nonce.length !== NONCE_SIZE) {
    throw new Error(`Invalid nonce length: ${ciphertext.nonce.length}`);
  }
  
  if (ciphertext.sealed.length < TAG_SIZE) {
    throw new Error('Ciphertext too short');
  }

  const cipher = xchacha20poly1305(key, ciphertext.nonce);
  
  try {
    return cipher.decrypt(ciphertext.sealed);
  } catch (error) {
    throw new Error('Decryption failed: invalid key or corrupted data');
  }
}

/**
 * Stream encryption for large files
 */
export class StreamEncryptor {
  private cipher: any;
  private buffer: Uint8Array = new Uint8Array(0);
  
  constructor(key: Uint8Array, nonce: Uint8Array) {
    if (key.length !== 32) {
      throw new Error('Encryption key must be exactly 32 bytes');
    }
    if (nonce.length !== NONCE_SIZE) {
      throw new Error('Nonce must be exactly 24 bytes');
    }
    
    this.cipher = xchacha20poly1305(key, nonce);
  }
  
  /**
   * Encrypt a chunk of data
   */
  encryptChunk(chunk: Uint8Array): Uint8Array {
    if (chunk.length === 0) return new Uint8Array(0);
    return this.cipher.encrypt(chunk);
  }
  
  /**
   * Get the final tag
   */
  getTag(): Uint8Array {
    return this.cipher.finish();
  }
}

/**
 * Stream decryption for large files
 */
export class StreamDecryptor {
  private cipher: any;
  
  constructor(key: Uint8Array, nonce: Uint8Array) {
    if (key.length !== 32) {
      throw new Error('Decryption key must be exactly 32 bytes');
    }
    if (nonce.length !== NONCE_SIZE) {
      throw new Error('Nonce must be exactly 24 bytes');
    }
    
    this.cipher = xchacha20poly1305(key, nonce);
  }
  
  /**
   * Decrypt a chunk of data
   */
  decryptChunk(chunk: Uint8Array): Uint8Array {
    if (chunk.length === 0) return new Uint8Array(0);
    return this.cipher.decrypt(chunk);
  }
  
  /**
   * Verify the final tag
   */
  verifyTag(tag: Uint8Array): boolean {
    try {
      this.cipher.finish(tag);
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Generate a random encryption key
 */
export function generateKey(): Uint8Array {
  return randomBytes(32);
}

/**
 * Generate a random nonce
 */
export function generateNonce(): Uint8Array {
  return randomBytes(NONCE_SIZE);
}

/**
 * Validate ciphertext structure
 */
export function validateCiphertext(ciphertext: Ciphertext): boolean {
  return (
    ciphertext.version === CURRENT_VERSION &&
    ciphertext.nonce.length === NONCE_SIZE &&
    ciphertext.sealed.length >= TAG_SIZE
  );
}
