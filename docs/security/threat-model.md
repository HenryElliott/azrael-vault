# Azrael Vault Threat Model

## Overview

Azrael Vault is designed with a "zero-knowledge" security model where the server never has access to plaintext user data. This document outlines the threat model, security assumptions, and mitigations.

## Security Assumptions

### Trusted Components
- **User's device**: The user's computer/phone is trusted
- **User's passphrase**: The master passphrase is kept secret by the user
- **Client-side code**: The JavaScript/TypeScript application code is trusted

### Untrusted Components
- **Sync server**: The broker service that facilitates synchronization
- **Network**: All network communications
- **Storage providers**: Cloud storage services (if used)
- **Other devices**: Other user devices (trusted but separate)

## Threat Vectors

### 1. Passive Network Attacks
**Threat**: Eavesdropping on network communications
**Risk**: Medium
**Mitigation**: 
- All sync data is encrypted with XChaCha20-Poly1305
- TLS 1.3 for transport encryption
- No plaintext metadata transmitted

### 2. Active Network Attacks
**Threat**: Man-in-the-middle attacks, data modification
**Risk**: Medium
**Mitigation**:
- Authenticated encryption prevents data tampering
- TLS certificate pinning
- Cryptographic signatures on sync messages

### 3. Server Compromise
**Threat**: Sync server is compromised
**Risk**: Low
**Mitigation**:
- Server never receives plaintext data
- All data encrypted client-side before transmission
- Server only handles encrypted blobs and metadata

### 4. Device Compromise
**Threat**: User's device is compromised
**Risk**: High
**Mitigation**:
- Passphrase not stored on device
- Keys derived on-demand from passphrase
- Memory protection (where possible)
- Secure key storage using OS keychains

### 5. Physical Access
**Threat**: Unauthorized physical access to device
**Risk**: Medium
**Mitigation**:
- Device-level encryption (FileVault, BitLocker)
- Auto-lock after inactivity
- Secure key storage

### 6. Side-Channel Attacks
**Threat**: Timing attacks, memory dumps
**Risk**: Low
**Mitigation**:
- Constant-time cryptographic operations
- Secure memory clearing
- ASLR and other memory protections

## Cryptographic Design

### Key Hierarchy
```
Master Passphrase
    ↓ (Argon2id)
Master Key (MK)
    ↓ (XChaCha20-Poly1305)
Document Keys (DK1, DK2, ...)
    ↓ (XChaCha20-Poly1305)
Document Content
```

### Key Derivation
- **Algorithm**: Argon2id
- **Parameters**: t=3, m=256MB, p=1 (desktop)
- **Salt**: Device-specific + vault-specific
- **Output**: 256-bit master key

### Encryption
- **Algorithm**: XChaCha20-Poly1305
- **Key size**: 256 bits
- **Nonce**: 24 bytes (random)
- **Tag**: 16 bytes (Poly1305)

### Key Wrapping
- **Algorithm**: XChaCha20-Poly1305
- **Purpose**: Encrypt document keys with master key
- **Benefits**: Key rotation, secure storage

## Data Flow Security

### Document Creation
1. Generate random document key (DK)
2. Encrypt document content with DK
3. Wrap DK with master key (MK)
4. Store encrypted content + wrapped key
5. Sync encrypted data to server

### Document Access
1. User enters passphrase
2. Derive master key (MK) from passphrase
3. Unwrap document key (DK) with MK
4. Decrypt document content with DK
5. Display plaintext to user

### Sync Process
1. Encrypt all data client-side
2. Transmit encrypted blobs to server
3. Server stores encrypted data
4. Other devices download encrypted data
5. Decrypt using local keys

## Non-Goals

### What We Don't Protect Against
- **Compromised endpoint**: If the user's device is fully compromised, all bets are off
- **Passphrase compromise**: If the master passphrase is leaked, all data is accessible
- **Social engineering**: Users can be tricked into revealing their passphrase
- **Malicious client code**: If the application code is modified, security is compromised

### Limitations
- **No forward secrecy**: Historical data remains accessible if master key is compromised
- **No deniability**: Cryptographic proof of data existence
- **No quantum resistance**: Current algorithms may be vulnerable to quantum computers

## Security Recommendations

### For Users
1. Use a strong, unique passphrase
2. Keep your device secure and updated
3. Use device-level encryption
4. Regularly backup your vault
5. Be cautious of phishing attempts

### For Developers
1. Regular security audits
2. Dependency vulnerability scanning
3. Secure coding practices
4. Penetration testing
5. Bug bounty program

## Incident Response

### Data Breach
1. Assess scope of compromise
2. Notify affected users
3. Rotate compromised keys
4. Investigate root cause
5. Implement additional mitigations

### Vulnerability Disclosure
1. Acknowledge receipt within 48 hours
2. Assess severity and impact
3. Develop fix and test thoroughly
4. Release security update
5. Credit researchers appropriately

## Compliance

### GDPR
- Data minimization: Only encrypted data stored
- Right to be forgotten: Complete data deletion
- Data portability: Export encrypted data

### HIPAA
- Encryption at rest and in transit
- Access controls and audit logs
- Secure key management

### SOC 2
- Security controls documentation
- Regular security assessments
- Incident response procedures

## Future Enhancements

### Planned Security Features
- **Post-quantum cryptography**: Migration to quantum-resistant algorithms
- **Forward secrecy**: Key rotation for historical data
- **Deniable encryption**: Plausible deniability features
- **Hardware security modules**: Integration with TPM/HSM
- **Multi-party computation**: Distributed key management

### Research Areas
- **Zero-knowledge proofs**: Prove data properties without revealing data
- **Homomorphic encryption**: Compute on encrypted data
- **Secure enclaves**: Intel SGX, ARM TrustZone integration
- **Blockchain integration**: Decentralized identity and access control
