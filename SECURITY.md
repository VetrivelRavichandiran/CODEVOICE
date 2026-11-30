# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.1.x   | :white_check_mark: |
| < 1.1   | :x:                |

## Reporting a Vulnerability

We take the security of CODEVOICE seriously. If you discover a security vulnerability, please report it responsibly.

### How to Report

**Please do NOT open a public issue** for security vulnerabilities. Instead, report them privately via:

- **Email:** [vetrivelrp2005@gmail.com](mailto:vetrivelrp2005@gmail.com)
- **GitHub Security Advisories:** Use the "Report a vulnerability" button on the [Security tab](https://github.com/VetrivelRavichandiran/CODEVOICE/security) of the repository.

### What to Include

When reporting a vulnerability, please include:

1. A clear description of the vulnerability
2. Steps to reproduce the issue
3. Potential impact (what an attacker could do)
4. Suggested fix (if you have one)
5. Any relevant screenshots or logs

### Response Timeline

- **Acknowledgment:** Within 48 hours
- **Initial Assessment:** Within 5 business days
- **Resolution:** We will work to fix critical issues as quickly as possible

### Scope

This policy applies to the CODEVOICE source code and its dependencies. Issues related to third-party services (OpenAI, Google, etc.) should be reported to those providers directly.

### Safe Harbor

We support the use of responsible vulnerability research and disclosure. You will not be sued or take legal action for research activities that are consistent with this policy.

## Security Best Practices

If you're deploying CODEVOICE:

- Never commit API keys or secrets to the repository
- Use environment variables for all sensitive configuration
- Keep dependencies up to date (`npm audit`)
- Use HTTPS for all production deployments
- Restrict CORS origins to your actual frontend domain
