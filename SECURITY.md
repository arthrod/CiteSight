# Security Policy

## Supported Versions

We release patches for security vulnerabilities. Currently supported versions:

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

We take the security of CiteSight seriously. If you believe you have found a security vulnerability, please report it to us as described below.

### Please Do Not

- **Do not** open a public GitHub issue for security vulnerabilities
- **Do not** disclose the vulnerability publicly until it has been addressed
- **Do not** exploit the vulnerability beyond what is necessary to demonstrate it

### Please Do

1. **Report via GitHub Security Advisories** at https://github.com/JaySmith502/cite-sight/security/advisories/new with:
   - A description of the vulnerability
   - Steps to reproduce the issue
   - Potential impact of the vulnerability
   - Any suggested fixes (if you have them)

2. **Allow us time** to respond and fix the issue before public disclosure
   - We aim to respond within 48 hours
   - We aim to release a fix within 7-14 days for critical issues

3. **Provide your contact information** if you'd like to be credited for the discovery

### What to Expect

- **Acknowledgment**: We'll acknowledge receipt of your vulnerability report within 48 hours
- **Communication**: We'll keep you informed about our progress in addressing the issue
- **Credit**: With your permission, we'll credit you in our security advisories
- **Fix**: We'll work to release a fix as quickly as possible

## Security Best Practices for Users

### Environment Variables

- **Never commit** `.env.local` or any file containing secrets to version control
- **Rotate credentials** regularly (API keys, database passwords, etc.)
- **Use different credentials** for development, staging, and production
- **Limit access** to production credentials to only those who need it

### API Keys

- **CourtListener API**: Keep your API key secret, rotate if exposed
- **LlamaParse API**: Keep your API key secret (optional service for PDF extraction)
- **Cloudflare Turnstile**: Site key is public, secret key must remain private

### Application Security

- **HTTPS only**: Always use HTTPS in production
- **CSP headers**: Review and maintain Content Security Policy headers
- **Input validation**: All user inputs are validated with Zod schemas
- **Rate limiting**: CourtListener API calls are rate-limited client-side

### Deployment Security

- **Docker**: Container runs as non-root user for security
- **Environment variables**: Use environment variables, not hardcoded secrets
- **CORS**: Configure CORS appropriately for your domain

## Known Security Considerations

### Client-Side API Keys

The CourtListener API key is exposed client-side (`VITE_COURTLISTENER_API_KEY`). This is necessary for the self-hosted application to function but means:

- **Rate limiting** is enforced client-side (can be bypassed)
- **API key** could be extracted from the bundle
- **Recommended**: For high-traffic deployments, implement a server-side proxy

## Security Updates

We will publish security advisories for:

- **Critical vulnerabilities**: Immediate notification via GitHub Security Advisories
- **High severity issues**: Notification within 48 hours
- **Medium/Low severity**: Included in regular release notes

Subscribe to:
- GitHub Security Advisories for this repository
- Release notifications
- Our security mailing list (if you're running a production instance)

## Responsible Disclosure

We follow responsible disclosure practices:

1. **Private reporting**: Vulnerabilities reported privately first
2. **Fix development**: We develop and test a fix
3. **Coordinated disclosure**: We coordinate disclosure timing with reporter
4. **Public disclosure**: We publish security advisory after fix is released
5. **Credit**: We credit researchers who report responsibly

## Security Hall of Fame

We maintain a list of security researchers who have responsibly disclosed vulnerabilities:

<!-- This section will be populated as vulnerabilities are reported and fixed -->

*No vulnerabilities have been reported yet.*

## Contact

- **Security issues**: [Open a private security advisory](https://github.com/JaySmith502/cite-sight/security/advisories/new)
- **General questions**: [GitHub Discussions](https://github.com/JaySmith502/cite-sight/discussions)

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [CourtListener API Documentation](https://www.courtlistener.com/help/api/)

---

Thank you for helping keep CiteSight and its users safe!
