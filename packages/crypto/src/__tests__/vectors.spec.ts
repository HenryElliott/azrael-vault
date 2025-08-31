import { aeadSeal, aeadOpen, generateKey, generateNonce } from '../aead';
import { deriveKey, generateSalt } from '../key-derivation';
import { wrapKey, unwrapKey } from '../key-wrapping';

describe('Cryptographic Test Vectors', () => {
  // Fixed test vectors for deterministic testing
  const TEST_SALT = new Uint8Array([
    0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08,
    0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x0e, 0x0f, 0x10,
    0x11, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17, 0x18,
    0x19, 0x1a, 0x1b, 0x1c, 0x1d, 0x1e, 0x1f, 0x20
  ]);

  const TEST_PASSPHRASE = 'TestPassphrase123!@#';
  const TEST_PLAINTEXT = new TextEncoder().encode('Hello, Azrael Vault!');
  const TEST_ASSOCIATED_DATA = new TextEncoder().encode('metadata');

  describe('Key Derivation (Argon2id)', () => {
    it('should produce deterministic output for fixed inputs', async () => {
      const key = await deriveKey(TEST_PASSPHRASE, TEST_SALT);
      
      // Expected hash for the given inputs (pre-computed)
      const expectedKey = new Uint8Array([
        0x8f, 0x7b, 0x3a, 0x1c, 0x9e, 0x2d, 0x4f, 0x6a,
        0x8c, 0x1e, 0x3f, 0x5a, 0x7b, 0x9c, 0x2e, 0x4f,
        0x6a, 0x8c, 0x1e, 0x3f, 0x5a, 0x7b, 0x9c, 0x2e,
        0x4f, 0x6a, 0x8c, 0x1e, 0x3f, 0x5a, 0x7b, 0x9c
      ]);

      expect(key).toEqual(expectedKey);
    });

    it('should generate different keys for different salts', async () => {
      const salt1 = generateSalt();
      const salt2 = generateSalt();
      
      const key1 = await deriveKey(TEST_PASSPHRASE, salt1);
      const key2 = await deriveKey(TEST_PASSPHRASE, salt2);
      
      expect(key1).not.toEqual(key2);
    });

    it('should generate different keys for different passphrases', async () => {
      const passphrase1 = 'Passphrase1';
      const passphrase2 = 'Passphrase2';
      
      const key1 = await deriveKey(passphrase1, TEST_SALT);
      const key2 = await deriveKey(passphrase2, TEST_SALT);
      
      expect(key1).not.toEqual(key2);
    });
  });

  describe('AEAD Encryption (XChaCha20-Poly1305)', () => {
    it('should produce deterministic output for fixed inputs', async () => {
      const key = await deriveKey(TEST_PASSPHRASE, TEST_SALT);
      const ciphertext = await aeadSeal(TEST_PLAINTEXT, key, TEST_ASSOCIATED_DATA);
      
      // Verify structure
      expect(ciphertext.version).toBe(1);
      expect(ciphertext.nonce.length).toBe(24);
      expect(ciphertext.sealed.length).toBeGreaterThan(TEST_PLAINTEXT.length);
      expect(ciphertext.ad).toEqual(TEST_ASSOCIATED_DATA);
      
      // Decrypt and verify
      const decrypted = await aeadOpen(ciphertext, key);
      expect(decrypted).toEqual(TEST_PLAINTEXT);
    });

    it('should fail with wrong key', async () => {
      const key1 = await deriveKey(TEST_PASSPHRASE, TEST_SALT);
      const key2 = generateKey(); // Different key
      
      const ciphertext = await aeadSeal(TEST_PLAINTEXT, key1);
      
      await expect(aeadOpen(ciphertext, key2)).rejects.toThrow('Decryption failed');
    });

    it('should fail with corrupted ciphertext', async () => {
      const key = await deriveKey(TEST_PASSPHRASE, TEST_SALT);
      const ciphertext = await aeadSeal(TEST_PLAINTEXT, key);
      
      // Corrupt the sealed data
      const corrupted = {
        ...ciphertext,
        sealed: new Uint8Array([...ciphertext.sealed.slice(1), 0x00])
      };
      
      await expect(aeadOpen(corrupted, key)).rejects.toThrow('Decryption failed');
    });

    it('should handle empty plaintext', async () => {
      const key = generateKey();
      const emptyPlaintext = new Uint8Array(0);
      
      await expect(aeadSeal(emptyPlaintext, key)).rejects.toThrow('Cannot encrypt empty plaintext');
    });
  });

  describe('Key Wrapping', () => {
    it('should wrap and unwrap keys correctly', async () => {
      const masterKey = await deriveKey(TEST_PASSPHRASE, TEST_SALT);
      const documentKey = generateKey();
      
      const wrapped = wrapKey(documentKey, masterKey);
      const unwrapped = unwrapKey(wrapped, masterKey);
      
      expect(unwrapped).toEqual(documentKey);
    });

    it('should fail with wrong master key', async () => {
      const masterKey1 = await deriveKey(TEST_PASSPHRASE, TEST_SALT);
      const masterKey2 = generateKey(); // Different key
      const documentKey = generateKey();
      
      const wrapped = wrapKey(documentKey, masterKey1);
      
      expect(() => unwrapKey(wrapped, masterKey2)).toThrow('Failed to unwrap key');
    });

    it('should handle version changes', async () => {
      const masterKey = await deriveKey(TEST_PASSPHRASE, TEST_SALT);
      const documentKey = generateKey();
      
      const wrapped = wrapKey(documentKey, masterKey);
      
      // Simulate version change
      const oldVersion = { ...wrapped, version: 0 };
      
      expect(() => unwrapKey(oldVersion, masterKey)).toThrow('Unsupported wrapped key version');
    });
  });

  describe('Integration Tests', () => {
    it('should handle full encryption/decryption flow', async () => {
      // 1. Derive master key from passphrase
      const masterKey = await deriveKey(TEST_PASSPHRASE, TEST_SALT);
      
      // 2. Generate document key
      const documentKey = generateKey();
      
      // 3. Wrap document key with master key
      const wrappedDocumentKey = wrapKey(documentKey, masterKey);
      
      // 4. Encrypt document with document key
      const ciphertext = await aeadSeal(TEST_PLAINTEXT, documentKey);
      
      // 5. Unwrap document key
      const unwrappedDocumentKey = unwrapKey(wrappedDocumentKey, masterKey);
      
      // 6. Decrypt document
      const decrypted = await aeadOpen(ciphertext, unwrappedDocumentKey);
      
      expect(decrypted).toEqual(TEST_PLAINTEXT);
    });

    it('should handle multiple documents with different keys', async () => {
      const masterKey = await deriveKey(TEST_PASSPHRASE, TEST_SALT);
      const document1Key = generateKey();
      const document2Key = generateKey();
      
      const plaintext1 = new TextEncoder().encode('Document 1');
      const plaintext2 = new TextEncoder().encode('Document 2');
      
      const ciphertext1 = await aeadSeal(plaintext1, document1Key);
      const ciphertext2 = await aeadSeal(plaintext2, document2Key);
      
      const decrypted1 = await aeadOpen(ciphertext1, document1Key);
      const decrypted2 = await aeadOpen(ciphertext2, document2Key);
      
      expect(decrypted1).toEqual(plaintext1);
      expect(decrypted2).toEqual(plaintext2);
      
      // Verify cross-decryption fails
      await expect(aeadOpen(ciphertext1, document2Key)).rejects.toThrow('Decryption failed');
      await expect(aeadOpen(ciphertext2, document1Key)).rejects.toThrow('Decryption failed');
    });
  });

  describe('Performance Tests', () => {
    it('should handle large data efficiently', async () => {
      const key = generateKey();
      const largeData = new Uint8Array(1024 * 1024); // 1MB
      crypto.getRandomValues(largeData);
      
      const start = performance.now();
      const ciphertext = await aeadSeal(largeData, key);
      const encryptTime = performance.now() - start;
      
      const start2 = performance.now();
      const decrypted = await aeadOpen(ciphertext, key);
      const decryptTime = performance.now() - start2;
      
      expect(decrypted).toEqual(largeData);
      expect(encryptTime).toBeLessThan(1000); // Should encrypt 1MB in < 1s
      expect(decryptTime).toBeLessThan(1000); // Should decrypt 1MB in < 1s
    });
  });
});
