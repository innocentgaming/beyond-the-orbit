# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this repository or the deployed portfolio (`https://beyond-the-orbit-hazel.vercel.app/`), please report it responsibly by emailing:

- **Email:** `aadiyadav1706@gmail.com`

Please include a clear description of the issue, steps to reproduce, and any relevant URL or screenshot. Do not open public issues for undisclosed security vulnerabilities.

## Security Practices

- No API keys, credentials, or `.env` files are committed to this repository (enforced via `.gitignore`).
- External links use `rel="noopener noreferrer"`.
- HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) are configured in `next.config.mjs`.
- Automated dependency updates are configured via Dependabot (`.github/dependabot.yml`).
- Continuous integration runs TypeScript checks, linting, tests, and production builds on pull requests and pushes to `main`.
