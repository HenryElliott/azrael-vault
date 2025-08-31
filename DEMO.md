# Azrael Vault Demo Script

This document provides a step-by-step demo script for showcasing Azrael Vault's capabilities. This demo should take approximately 2-3 minutes and highlights the key features that make this project portfolio-gold.

## Related Documentation

- [README.md](README.md) - Project overview and features
- [QUICKSTART.md](QUICKSTART.md) - Setup instructions
- [CONTRIBUTING.md](CONTRIBUTING.md) - Development guide
- [SECURITY.md](SECURITY.md) - Security features

## Demo Setup

### Prerequisites
- Desktop app running
- Screen sharing ready

### Demo Flow

## 1. Welcome & Introduction (30 seconds)

**Script**: "Welcome to Azrael Vault - a local-first, end-to-end encrypted knowledge vault. Think of it as 'Obsidian + Arc's Library + Signal's security model,' but open-source. Your data never leaves your device unencrypted."

**Action**: Show the welcome screen with the vault setup flow.

**Key Points**:
- Zero-knowledge encryption
- Local-first architecture
- Cross-platform support

## 2. Vault Creation & Security (45 seconds)

**Script**: "Let's create a new vault. Notice the passphrase requirements - we use Argon2id for key derivation with 256MB of memory, making brute force attacks extremely expensive."

**Action**: 
- Show passphrase validation
- Demonstrate the security requirements
- Create the vault

**Key Points**:
- Strong passphrase requirements
- Argon2id key derivation
- Security-first design

## 3. Document Creation & Encryption (45 seconds)

**Script**: "Now let's create a note. Everything is encrypted client-side with XChaCha20-Poly1305 before it's stored. Even the metadata is encrypted - the server never sees plaintext."

**Action**:
- Create a new note
- Add some content with markdown
- Show bi-directional links `[[like this]]`
- Add tags

**Key Points**:
- Client-side encryption
- Markdown support
- Bi-directional linking
- Tag organization

## 4. File Cabinet & Attachments (30 seconds)

**Script**: "Let's add a PDF to our vault. The file is encrypted and stored locally, but we can still search its contents thanks to our WASM-powered OCR."

**Action**:
- Upload a PDF
- Show the encrypted storage
- Demonstrate inline preview

**Key Points**:
- Encrypted file storage
- OCR capabilities
- Inline previews

## 5. Powerful Search (30 seconds)

**Script**: "Search is powered by Tantivy compiled to WebAssembly, making it incredibly fast while keeping everything local. Let's search for content that only appears inside that PDF."

**Action**:
- Perform a search
- Show results from different document types
- Highlight search performance

**Key Points**:
- WASM-powered search
- Cross-document search
- OCR text search
- Local-only operation

## 6. Cross-Device Sync (30 seconds)

**Script**: "Now let's sync to another device. We use CRDTs for conflict-free merging and WebRTC for peer-to-peer sync when possible, falling back to our relay server when needed."

**Action**:
- Show device linking (QR code)
- Demonstrate real-time sync
- Show conflict resolution

**Key Points**:
- CRDT-based sync
- Peer-to-peer when possible
- Conflict-free merging
- Offline-first design

## 7. Secure Sharing (30 seconds)

**Script**: "Let's create a time-boxed share link. The document is re-encrypted with an ephemeral key, and the recipient gets a sealed copy that expires automatically."

**Action**:
- Create a share link
- Show the time-boxed access
- Demonstrate revocation

**Key Points**:
- Time-boxed sharing
- Ephemeral keys
- Instant revocation
- Audit logging

## 8. Security Deep Dive (30 seconds)

**Script**: "Let me show you our threat model. We explicitly define what we protect against and what we don't. The server never sees plaintext, and we use modern cryptographic standards throughout."

**Action**:
- Open security documentation
- Show threat model
- Highlight cryptographic choices

**Key Points**:
- Comprehensive threat model
- Modern cryptography
- Zero-knowledge design
- Security transparency

## 9. Architecture Overview (30 seconds)

**Script**: "The architecture is designed for security and performance. We use Tauri for the desktop app, React for the UI, Rust for performance-critical operations, and everything is built with TypeScript for type safety."

**Action**:
- Show architecture diagram
- Highlight key technologies
- Mention the monorepo structure

**Key Points**:
- Modern tech stack
- Type safety
- Performance optimization
- Clean architecture

## 10. Portfolio Value (30 seconds)

**Script**: "This project demonstrates expertise in security design, systems architecture, modern frontend development, and full-stack engineering. It's production-ready with CI/CD, comprehensive testing, and professional documentation."

**Action**:
- Show GitHub repository
- Highlight badges and documentation
- Mention deployment pipeline

**Key Points**:
- Production-ready code
- Comprehensive testing
- Professional documentation
- Modern development practices

## Demo Tips

### Technical Preparation
- Have the app pre-loaded with sample data
- Test all features before the demo
- Have backup screenshots ready
- Ensure stable internet connection

### Presentation Tips
- Speak confidently about the technical decisions
- Emphasize the security-first approach
- Highlight the modern tech stack
- Show enthusiasm for the project

### Common Questions to Prepare For
- "How does the encryption work?"
- "What happens if I lose my passphrase?"
- "How does sync work offline?"
- "What's the performance like with large files?"
- "How do you handle conflicts?"

### Portfolio Talking Points
- **Security Design**: Proper cryptography, threat modeling
- **Systems Architecture**: Sync, CRDTs, search indexing
- **Frontend Craft**: Modern UI, accessibility, animations
- **Backend/Serverless**: Sync broker, share tokens, webhooks
- **DevOps**: CI/CD, testing, documentation

## Demo Checklist

- [ ] App loads successfully
- [ ] Sample data is available
- [ ] All features work as expected
- [ ] Screen sharing is configured
- [ ] Backup materials are ready
- [ ] Timing is practiced
- [ ] Key talking points are memorized

## Post-Demo

### Follow-up Materials
- GitHub repository link
- Documentation links
- Security whitepaper
- Architecture diagrams
- Contact information

### Next Steps
- Answer technical questions
- Discuss implementation details
- Show additional features if time permits
- Provide access to the codebase

---

**Remember**: This demo showcases not just the product, but your ability to build complex, secure, production-ready software. Confidence in the technical decisions and architecture choices is key to making a strong impression.
