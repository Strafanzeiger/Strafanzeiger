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

## Development Environment vs. Built Extension

This project uses the Plasmo / Parcel / esbuild toolchain during development. GitHub may report security alerts for some of these development-only dependencies.

It is important to distinguish between the built extension and the development environment:

### 1. The built extension (`pnpm build`)

Running `pnpm build` produces a static Chrome Manifest V3 bundle in `build/chrome-mv3-prod/`. This output:

- contains only static JavaScript/HTML/CSS files, plus resource files such as images and license texts
- contains no development server and runs only in the Chrome extension runtime
- contains small Parcel runtime loader snippets (e.g. `parcelRequire`) that resolve modules inside the bundle

  - these snippets do **not** include any dev-server or build-tool functionality
  - they do **not** include msgpackr, the CSP parser, esbuild dev server, Svelte tooling, tsup, or similar

- lists all third-party licenses (including development dependencies) as plain text, which has no security effect

The runtime code of the extension does not parse untrusted MessagePack, CSP headers, or untrusted HTML. Therefore, the vulnerabilities reported for msgpackr, the CSP parser, esbuild dev server, Parcel dev server, Svelte SSR, or tsup do not affect the built MV3 extension.

### 2. The development environment (`pnpm dev`)

When running `pnpm dev`, Plasmo starts a local development server on `localhost` to provide hot reload and fast rebuilds. Some of the vulnerabilities reported for Parcel or esbuild relate specifically to such development servers.

These issues:

- apply only while the developer is running `pnpm dev`,
- affect only the local development machine,
- and do not affect users who build or use the generated extension.

Recommended precautions during development:

- Use a separate browser profile when running `pnpm dev`.
- Avoid opening untrusted websites in the same profile while the dev server is running.
- The dev server is bound to `localhost` and cannot be accessed externally.

#### Optional: Development without any dev server (`pnpm build` workflow)

Developers who prefer to avoid dev-server functionality entirely can work using:

```
pnpm build
```

and manually reload the unpacked extension in Chrome. This produces the same static MV3 bundle that users receive and avoids all dev-server code paths altogether. This workflow is slightly less convenient (no hot reload), but fully eliminates the dev-server class of vulnerabilities during development.

### Summary

- The built MV3 extension is static, does not embed any dev-server functionality, and does not include code paths affected by the reported vulnerabilities.
- The alerts concern tools used only during development.
- Developers who prefer to avoid dev-server behaviour entirely can develop using repeated `pnpm build` runs.
- We monitor upstream updates (Plasmo, Parcel, esbuild, Svelte) and upgrade when patched versions become available.

## Contact

For responsible disclosure, contact: `strafanzeiger@tutamail.com` or open a private advisory. Do not report vulnerabilities via public issues.

Thank you for helping keep Strafanzeiger secure!

---

Despite significant effort by contributors, information provided in this repository or the compiled extension may be wrong, misleading, insufficient for your circumstances, or out of date, and should under no circumstances be taken as legal advice — consult a legal counsel if you have any questions. The software is provided “as is”, without any warranty of any kind, and you use it at your own risk (see MIT license file). Anyone who builds a compiled version — whether for personal use or for distribution to others — becomes the provider of that version and is solely responsible for its use and for compliance with applicable law.
