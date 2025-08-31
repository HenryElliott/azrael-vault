# Azrael Vault Quick Start

Get Azrael Vault running on your machine in under 5 minutes.

## Prerequisites

- **Node.js** 18+ and **pnpm** 8+
- **Rust** (for Tauri desktop app)
- **Git**

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/HenryElliott/azrael-vault.git
   cd azrael-vault
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Setup Rust (for desktop app)**
   ```bash
   # Install Rust if you haven't already
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   
   # Build Tauri dependencies
   cd apps/desktop/src-tauri
   cargo build
   cd ../../..
   ```

## Development

### Start Development Servers

```bash
# Start desktop app
pnpm dev

# Or start specific app
pnpm --filter @azrael-vault/desktop dev
```

### Build for Production

```bash
# Build all packages
pnpm build

# Build desktop app
pnpm --filter @azrael-vault/desktop tauri:build
```

### Run Tests

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm --filter @azrael-vault/crypto test
```

## Project Structure

```
azrael-vault/
├── apps/
│   └── desktop/         # Tauri desktop app
├── packages/
│   ├── crypto/          # Cryptographic utilities
│   ├── crdt/            # CRDT collaboration
│   ├── search/          # Search functionality
│   ├── storage/         # Storage adapters
│   └── ui/              # Shared UI components
├── services/
│   └── broker/          # Sync broker server
└── docs/                # Documentation
```

## Key Features to Explore

### 1. Vault Setup
- Create a new vault with strong passphrase
- Experience the security-first onboarding

### 2. Document Creation
- Create notes with markdown support
- Add bi-directional links `[[like this]]`
- Organize with tags

### 3. File Management
- Upload and encrypt files
- Search within PDFs and images
- Inline previews

### 4. Search
- WASM-powered full-text search
- Cross-document search
- OCR text search

### 5. Sync & Sharing
- Device linking via QR codes
- Time-boxed share links
- Conflict-free merging

## Development Workflow

### Adding Features

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature
   ```

2. **Make changes in the appropriate package**
   - UI components: `packages/ui/`
   - Crypto functions: `packages/crypto/`
   - Storage logic: `packages/storage/`

3. **Test your changes**
   ```bash
   pnpm test
   pnpm lint
   pnpm type-check
   ```

4. **Submit a pull request**

### Package Development

Each package can be developed independently:

```bash
# Work on crypto package
cd packages/crypto
pnpm dev  # Watch mode for TypeScript

# Work on UI package
cd packages/ui
pnpm dev  # Watch mode for components
```

## Troubleshooting

### Common Issues

**Rust build fails**
```bash
# Update Rust
rustup update

# Clean and rebuild
cd apps/desktop/src-tauri
cargo clean
cargo build
```

**pnpm install fails**
```bash
# Clear cache and reinstall
pnpm store prune
rm -rf node_modules
pnpm install
```

**TypeScript errors**
```bash
# Check for type issues
pnpm type-check

# Rebuild packages
pnpm build
```

### Getting Help

- **Issues**: [GitHub Issues](https://github.com/HenryElliott/azrael-vault/issues)
- **Discussions**: [GitHub Discussions](https://github.com/HenryElliott/azrael-vault/discussions)
- **Documentation**: [docs/](docs/)

## Next Steps

1. **Read the documentation**
   - [Security Model](docs/security/threat-model.md)
   - [Architecture Decisions](docs/adr/)
   - [Contributing Guide](CONTRIBUTING.md)

2. **Explore the codebase**
   - Start with `packages/crypto/` for security features
   - Check `packages/ui/` for components
   - Look at `apps/desktop/` for the main app

3. **Contribute**
   - Pick a [good first issue](CONTRIBUTING.md#good-first-issues)
   - Follow the [contributing guide](CONTRIBUTING.md)
   - Join the community

## Demo Script

For a guided tour of the features, see [DEMO.md](DEMO.md) for a step-by-step demo script perfect for showcasing the project.

## Documentation

- [README.md](README.md) - Project overview and features
- [CONTRIBUTING.md](CONTRIBUTING.md) - How to contribute
- [SECURITY.md](SECURITY.md) - Security policy and features
- [docs/security/threat-model.md](docs/security/threat-model.md) - Security architecture
- [docs/adr/](docs/adr/) - Architecture Decision Records

---

Happy vaulting! 🔐
