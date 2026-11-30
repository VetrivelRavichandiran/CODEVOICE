# Contributing to CODEVOICE

Thank you for your interest in contributing to **CODEVOICE**! This document outlines the process for contributing to the project.

## 🌟 How to Contribute

### Reporting Bugs

Before creating a bug report, check the [issue tracker](https://github.com/VetrivelRavichandiran/CODEVOICE/issues) to avoid duplicates. When creating a bug report, include as much detail as possible:

- A clear and descriptive title
- Steps to reproduce the behavior
- Expected vs. actual behavior
- Screenshots or screen recordings if applicable
- Your environment (OS, browser, Node.js version)

### Suggesting Features

Feature suggestions are welcome! When suggesting a feature:

- Use a clear and descriptive title
- Describe the proposed functionality step by step
- Explain why this feature would be useful
- Consider alternative solutions

### Pull Requests

1. **Fork** the repository
2. **Create** a feature branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make** your changes
4. **Test** your changes (`npm test`)
5. **Build** the project (`npm run build`) to ensure no errors
6. **Commit** with a descriptive message:
   ```bash
   git commit -m "feat: add your feature description"
   ```
7. **Push** to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
8. **Open** a Pull Request against the `main` branch

## 📝 Commit Message Convention

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` — New feature
- `fix:` — Bug fix
- `docs:` — Documentation changes
- `style:` — Code style changes (formatting, etc.)
- `refactor:` — Code refactoring
- `test:` — Adding or updating tests
- `chore:` — Maintenance tasks

## 🧪 Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/VetrivelRavichandiran/CODEVOICE.git
   cd CODEVOICE
   ```
2. Install dependencies:
   ```bash
   npm install
   cd server && npm install && cd ..
   ```
3. Start the backend:
   ```bash
   cd server && npm start
   ```
4. Start the frontend (new terminal):
   ```bash
   npm run dev
   ```

## ✅ Code of Conduct

Please be respectful and inclusive in all interactions. See our [Code of Conduct](CODE_OF_CONDUCT.md) for details.

## 📄 License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).

## 🙏 Thank You!

Your contributions help make CODEVOICE better for everyone. We appreciate every contribution, big or small!
