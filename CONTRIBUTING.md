# Contributing to Azrael Vault

Thank you for your interest in contributing to Azrael Vault! This document provides guidelines and information for contributors.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Security](#security)
- [Pull Request Process](#pull-request-process)
- [Good First Issues](#good-first-issues)

## Related Documentation

- [README.md](README.md) - Project overview
- [QUICKSTART.md](QUICKSTART.md) - Quick setup guide
- [DEMO.md](DEMO.md) - Feature demo script
- [SECURITY.md](SECURITY.md) - Security policy

## Code of Conduct

This project adheres to the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

### Prerequisites

- **Node.js**: Version 18 or higher
- **pnpm**: Version 8 or higher
- **Rust**: Latest stable version (for Tauri)
- **Git**: Latest version

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/HenryElliott/azrael-vault.git
   cd azrael-vault
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Setup development environment**
   ```bash
   # Install Rust dependencies
   cd apps/desktop/src-tauri
   cargo build
   cd ../../..
   ```

## Development Setup

### Running the Development Server

```bash
# Start development server
pnpm dev

# Start specific app
pnpm --filter @azrael-vault/desktop dev
```

### Building for Production

```bash
# Build all packages
pnpm build

# Build specific app
pnpm --filter @azrael-vault/desktop build
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm --filter @azrael-vault/crypto test
```

## Project Structure

```
azrael-vault/
├── apps/                    # Applications
│   └── desktop/            # Tauri desktop app
├── packages/               # Shared packages
│   ├── crypto/             # Cryptographic utilities
│   ├── crdt/               # CRDT collaboration
│   ├── search/             # Search functionality
│   ├── storage/            # Storage adapters
│   └── ui/                 # Shared UI components
├── services/               # Backend services
│   └── broker/             # Sync broker server
├── docs/                   # Documentation

```

## Coding Standards

### TypeScript

- Use TypeScript strict mode
- Prefer interfaces over types for object shapes
- Use explicit return types for public functions
- Avoid `any` type - use `unknown` or proper types
- Use async/await over Promises

### React

- Use functional components with hooks
- Prefer composition over inheritance
- Use TypeScript for all components
- Follow React best practices

### Rust (Tauri)

- Follow Rust naming conventions
- Use proper error handling with `Result<T, E>`
- Write comprehensive documentation
- Use clippy for linting

### General

- Write self-documenting code
- Add JSDoc comments for public APIs
- Use meaningful variable and function names
- Keep functions small and focused
- Follow the DRY principle

## Testing

### Unit Tests

- Write tests for all public functions
- Use descriptive test names
- Test both success and failure cases
- Mock external dependencies

### Integration Tests

- Test component interactions
- Test API endpoints
- Test end-to-end workflows

### Security Tests

- Test cryptographic functions
- Validate input sanitization
- Test authentication flows
- Check for common vulnerabilities

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests with coverage
pnpm test:coverage

# Run tests in watch mode
pnpm test:watch
```

## Security

### Security Guidelines

- Never commit secrets or API keys
- Use environment variables for configuration
- Validate all user inputs
- Follow OWASP security guidelines
- Use secure cryptographic libraries

### Security Review Process

1. All security-related changes require review
2. Cryptographic changes need expert review
3. Security vulnerabilities should be reported privately
4. Follow responsible disclosure practices

## Pull Request Process

### Before Submitting

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
4. **Write tests** for new functionality
5. **Update documentation** if needed
6. **Run the test suite**
   ```bash
   pnpm test
   pnpm lint
   pnpm type-check
   ```

### Pull Request Guidelines

1. **Use descriptive titles** and descriptions
2. **Reference issues** that the PR addresses
3. **Include screenshots** for UI changes
4. **Add tests** for new functionality
5. **Update documentation** as needed
6. **Ensure CI passes** before requesting review

### Review Process

1. **Automated checks** must pass
2. **Code review** by maintainers
3. **Security review** for sensitive changes
4. **Documentation review** for new features
5. **Final approval** before merge

## Good First Issues

### Beginner-Friendly Issues

- [ ] Add dark/light theme toggle
- [ ] Implement keyboard shortcuts
- [ ] Add export functionality
- [ ] Create daily notes template
- [ ] Add unit tests for existing code
- [ ] Improve error messages
- [ ] Add loading states
- [ ] Implement undo/redo functionality

### Documentation Issues

- [ ] Write API documentation
- [ ] Create user guides
- [ ] Add code examples
- [ ] Update README files
- [ ] Create architecture diagrams

### Testing Issues

- [ ] Add unit tests
- [ ] Write integration tests
- [ ] Add end-to-end tests
- [ ] Improve test coverage
- [ ] Add performance tests

## Getting Help

### Communication Channels

- **GitHub Issues**: For bug reports and feature requests
- **GitHub Discussions**: For questions and general discussion
- **Discord**: For real-time chat (link in README)

### Resources

- [Project Documentation](docs/)
- [Security Documentation](docs/security/)
- [Architecture Decisions](docs/adr/)
- [Security Model](docs/security/threat-model.md)

## Recognition

Contributors will be recognized in:

- **README.md** contributors section
- **GitHub contributors** page
- **Release notes** for significant contributions
- **Project documentation** for major features

## License

By contributing to Azrael Vault, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Azrael Vault! Your contributions help make this project better for everyone.
