import { argon2id } from '@noble/hashes/argon2';
import { randomBytes } from '@noble/ciphers/webcrypto';
import type { KeyDerivationParams, KeyDerivationAlgorithm } from './types';

/**
 * Default Argon2id parameters optimized for security vs performance
 */
export const DEFAULT_ARGON2_PARAMS: KeyDerivationParams = {
  t: 3,        // 3 iterations
  m: 1 << 18,  // 256 MiB memory
  p: 1,        // 1 thread
  dkLen: 32    // 256-bit key
};

/**
 * Mobile-optimized parameters (lower memory usage)
 */
export const MOBILE_ARGON2_PARAMS: KeyDerivationParams = {
  t: 2,        // 2 iterations
  m: 1 << 16,  // 64 MiB memory
  p: 1,        // 1 thread
  dkLen: 32    // 256-bit key
};

/**
 * Derive a cryptographic key from a passphrase using Argon2id
 */
export async function deriveKey(
  passphrase: string,
  salt: Uint8Array,
  params: KeyDerivationParams = DEFAULT_ARGON2_PARAMS,
  algorithm: KeyDerivationAlgorithm = 'argon2id'
): Promise<Uint8Array> {
  if (algorithm !== 'argon2id') {
    throw new Error(`Unsupported key derivation algorithm: ${algorithm}`);
  }

  if (salt.length < 16) {
    throw new Error('Salt must be at least 16 bytes');
  }

  return argon2id({
    pwd: new TextEncoder().encode(passphrase),
    salt,
    t: params.t,
    m: params.m,
    p: params.p,
    dkLen: params.dkLen
  });
}

/**
 * Generate a cryptographically secure random salt
 */
export function generateSalt(length: number = 32): Uint8Array {
  if (length < 16) {
    throw new Error('Salt length must be at least 16 bytes');
  }
  return randomBytes(length);
}

/**
 * Derive vault keys from passphrase and device salt
 */
export async function deriveVaultKeys(
  passphrase: string,
  deviceSalt: Uint8Array,
  vaultId: string,
  params: KeyDerivationParams = DEFAULT_ARGON2_PARAMS
): Promise<Uint8Array> {
  // Combine device salt with vault ID for unique derivation
  const combinedSalt = new Uint8Array(deviceSalt.length + vaultId.length);
  combinedSalt.set(deviceSalt);
  combinedSalt.set(new TextEncoder().encode(vaultId), deviceSalt.length);
  
  return deriveKey(passphrase, combinedSalt, params);
}

/**
 * Validate passphrase strength
 */
export function validatePassphrase(passphrase: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (passphrase.length < 12) {
    errors.push('Passphrase must be at least 12 characters long');
  }
  
  if (!/[a-z]/.test(passphrase)) {
    errors.push('Passphrase must contain at least one lowercase letter');
  }
  
  if (!/[A-Z]/.test(passphrase)) {
    errors.push('Passphrase must contain at least one uppercase letter');
  }
  
  if (!/\d/.test(passphrase)) {
    errors.push('Passphrase must contain at least one digit');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(passphrase)) {
    errors.push('Passphrase must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}
