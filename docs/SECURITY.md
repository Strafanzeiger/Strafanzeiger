# Security Policy

Last updated: 2025-11-10

## Supported Versions

| Version | Supported |
| ------- | --------- |
| latest  | ✅        |
| older   | ❌        |

Please update to the latest release to receive security fixes.

## Reporting a Vulnerability

If you discover a security vulnerability, please report it privately so we have a chance to address it before public disclosure.

1. Email the maintainers (see contact information below), or
2. Open a private security advisory on GitHub.

Provide as much detail as possible, including steps to reproduce and any potential impact. We aim to acknowledge reports within 48 hours and provide a fix or mitigation within 7 days for critical issues.

## Security Best Practices

- Keep the extension updated to the latest version.
- Only install the extension from trusted sources (official GitHub releases).
- Guard your optional AI API keys. Do not share them or commit them to version control.
- Review generated reports before sharing them externally.
- Be aware that browser console logs (typically accessible through F12) may contain sensitive information processed by the extension. Avoid sharing console logs publicly without review.

## Project Security Measures

- All processing happens locally in the browser. No data is sent to servers controlled by Strafanzeiger contributors or third-partys (other then the AI services you activate).
- At-rest encryption: Any data stored in your browser storage (incl. API keys, PII in form fields, or temporarily stored artifacts such as report screenshots) is encrypted with installation-specific keys before it is written. This deters automated scanners, storage dumps, and casual access; targeted attacks (e.g., storage and code access or malware in a running browser) might still be able to extract it.
- Optional AI and Perplexity integrations communicate directly from the browser to the selected provider.
- Significant effort was taken to follow content security policy and Chrome extension best practices to limit exposure.

## Contact

For responsible disclosure, contact: `strafanzeiger@tutamail.com` or open a private advisory. Do not report vulnerabilities via public issues.

Thank you for helping keep Strafanzeiger secure!

---

Despite significant effort by contributors, information provided in this repository or the compiled extension may be wrong, misleading, insufficient for your circumstances, or out of date, and should under no circumstances be taken as legal advice — consult a legal counsel if you have any questions. The software is provided “as is”, without any warranty of any kind, and you use it at your own risk (see MIT license file). Anyone who builds a compiled version — whether for personal use or for distribution to others — becomes the provider of that version and is solely responsible for its use and for compliance with applicable law.
