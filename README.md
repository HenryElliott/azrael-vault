# Azrael Vault 🔐

> Local-first, end-to-end encrypted knowledge & media vault

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Security: E2EE](https://img.shields.io/badge/Security-E2EE-green.svg)](https://en.wikipedia.org/wiki/End-to-end_encryption)
[![Platform: Cross-platform](https://img.shields.io/badge/Platform-Cross--platform-blue.svg)](https://tauri.app/)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-%23FE5196?logo=conventionalcommits&logoColor=white)](https://conventionalcommits.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2-blue.svg)](https://reactjs.org/)
[![Tauri](https://img.shields.io/badge/Tauri-1.5-purple.svg)](https://tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-1.70-orange.svg)](https://www.rust-lang.org/)

**Think "Obsidian + Arc's Library + Signal's security model," but open-source.**

Azrael Vault is a local-first, end-to-end encrypted notebook and file cabinet with powerful WASM full-text search, offline-first sync, and a slick cross-platform UI. Your data never leaves your device unencrypted.

## 📋 Table of Contents

- [Features](#-features)
- [Quick Start](#-quick-start)
- [Architecture](#️-architecture)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Features

### 🔒 Zero-Knowledge Encryption
- **E2EE by default**: All notes, attachments, and metadata encrypted client-side
- **Argon2id key derivation**: Secure passphrase-to-key conversion
- **XChaCha20-Poly1305**: Modern authenticated encryption
- **Key-wrapping design**: Per-document keys wrapped by master key

### 📱 Cross-Platform
- **Desktop**: Native Tauri app (Windows/macOS/Linux)
- **Web**: Progressive Web App with offline support
- **Mobile**: Minimal companion app for quick capture

### 🔄 Local-First Sync
- **CRDT-based**: Conflict-free real-time collaboration
- **Peer-to-peer**: WebRTC when peers are online
- **Relay service**: Store-and-forward when offline
- **Works offline**: Full functionality without internet

### 🔍 Powerful Search
- **WASM-powered**: Tantivy search engine compiled to WebAssembly
- **Full-text indexing**: Search across notes, PDFs, and images
- **OCR support**: Extract text from images and documents
- **Fast & local**: No data sent to external search services

### 📚 Knowledge Management
- **Markdown editor**: Rich text with slash commands and code blocks
- **File cabinet**: PDFs, images, audio with inline previews
- **Bi-directional links**: `[[like this]]` for connected thinking
- **Tags & organization**: Flexible categorization system

### 🔗 Granular Sharing
- **Time-boxed links**: Create read-only or comment-only shares
- **Revocable**: Instantly revoke access to shared content
- **Audit logs**: Track who accessed what and when
- **Ephemeral keys**: Optional client-side re-encryption for shares

## 🚀 Quick Start

For detailed setup instructions, see [QUICKSTART.md](QUICKSTART.md).

### Desktop App
```bash
# Clone the repository
git clone https://github.com/HenryElliott/azrael-vault.git
cd azrael-vault

# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build
```

### Web App
*Coming soon!* The PWA version will be available at henryelliott.github.io/azrael-vault

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐
│   Desktop App   │    │   Sync Broker   │
│   (Tauri)       │    │   (Node.js)     │
└─────────────────┘    └─────────────────┘
         │                       │
         └───────────────────────┘
```

### Security Model

1. **Key Derivation**: Passphrase → Argon2id → Master Key
2. **Key Wrapping**: Master Key wraps Document Keys
3. **Document Encryption**: XChaCha20-Poly1305 with Document Keys
4. **Zero-Knowledge**: Server never sees plaintext

## 📋 Roadmap

- [x] **M0**: Project bootstrap and monorepo setup
- [ ] **M1**: Crypto & Storage implementation
- [ ] **M2**: Editor & Data layer
- [ ] **M3**: Search functionality
- [ ] **M4**: Sync & Sharing
- [ ] **M5**: Polish & Release

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

For a guided tour of features, see [DEMO.md](DEMO.md).

### Good First Issues
- [ ] Add dark/light theme toggle
- [ ] Implement keyboard shortcuts
- [ ] Add export functionality
- [ ] Create daily notes template

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Tauri](https://tauri.app/) for cross-platform desktop apps
- [Tantivy](https://github.com/quickwit-oss/tantivy) for fast search
- [Y.js](https://github.com/yjs/yjs) for CRDT collaboration
- [libsodium](https://doc.libsodium.org/) for cryptography

---

**Azrael Vault** - Your knowledge, your control, your vault. 🔐
