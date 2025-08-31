# ADR 0002: Cryptographic Library Choice

## Date: 2024-01-15

## Context

We need to choose cryptographic libraries for Azrael Vault that provide:
- Strong security guarantees
- Good performance
- Cross-platform compatibility
- Active maintenance
- Audit history

## Decision

We will use the following cryptographic libraries:

### Core Cryptography
- **@noble/hashes**: For Argon2id key derivation
- **@noble/ciphers**: For XChaCha20-Poly1305 encryption
- **libsodium-wrappers**: For additional cryptographic operations

### Rationale
1. **@noble/hashes**: Modern, well-audited, pure JavaScript implementation
2. **@noble/ciphers**: Part of the same ecosystem, consistent API
3. **libsodium-wrappers**: Battle-tested, widely used, comprehensive

## Consequences

### Pros
- **Security**: All libraries have been extensively audited
- **Performance**: Optimized implementations
- **Maintenance**: Active development and security updates
- **Ecosystem**: Well-integrated with modern JavaScript/TypeScript
- **Standards**: Implement standard algorithms (RFC 9106, RFC 8439)

### Cons
- **Bundle size**: Multiple libraries increase bundle size
- **Complexity**: Need to manage multiple cryptographic APIs
- **Dependencies**: More external dependencies to maintain

## Alternatives Considered

1. **Node.js crypto**: Limited to Node.js environment
2. **Web Crypto API**: Limited algorithm support, no Argon2id
3. **SJCL**: Older library, less active development
4. **Forge**: Large bundle size, complex API

## Links

- [@noble/hashes documentation](https://github.com/paulmillr/noble-hashes)
- [@noble/ciphers documentation](https://github.com/paulmillr/noble-ciphers)
- [libsodium documentation](https://doc.libsodium.org/)
- [RFC 9106 - Argon2](https://datatracker.ietf.org/doc/html/rfc9106)
- [RFC 8439 - ChaCha20 and Poly1305](https://datatracker.ietf.org/doc/html/rfc8439)
