# Contributing to Strafanzeiger

Thank you for your interest in contributing!

## 🚀 Getting Started

1. **Fork the repository**
   ```bash
   # Use the GitHub UI to create your fork
   ```
2. **Clone your fork**
   ```bash
   git clone https://github.com/Strafanzeiger/Strafanzeiger.git
   cd Strafanzeiger
   ```
3. **Install dependencies**
   ```bash
   pnpm install
   ```
4. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## 🧑‍💻 Development Setup

### Prerequisites

- Node.js (LTS)
- pnpm (`npm install -g pnpm`)
- Chrome or Chromium browser

### Development Mode

```bash
pnpm dev
```

The command refreshes third-party license docs before starting Plasmo.  
Afterwards load the extension from `build/chrome-mv3-dev/` in Chrome:

1. Navigate to `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select `build/chrome-mv3-dev/`

### Production Build

```bash
pnpm build
```

This also regenerates the license inventory so the bundled docs stay current.

### Useful Scripts

- `pnpm generate-licenses`: Updates `docs/THIRD_PARTY_LICENSES.md` and the Third-Party Licenses UI. Runs automatically before `dev`, `build`, and `package`.
- `pnpm clean`: Removes `build/`, `.plasmo/`, and `.parcel-cache/`.
- `pnpm dev:clean` / `pnpm build:clean`: Cleans artifacts first, then starts `pnpm dev` or `pnpm build`.
- `pnpm lint`: Checks code style and formatting without making changes.
- `pnpm fmt`: Applies Prettier formatting fixes.
- `pnpm fix`: Applies ESLint and Prettier fixes in one pass.
- `pnpm check`: Runs `clean`, updates license documentation, and checks code style and formatting.
- `pnpm package`: Generates a production-ready extension package (includes license generation).
- `pnpm release`: Runs `check`, `build`, and `package` sequentially—ideal as a final gatekeeper.

## Project Language

**This project uses JavaScript throughout.** While a `tsconfig.json` exists, it's only required by Plasmo's build tooling—not for type-checking. All code is written in `.js` and `.jsx`. Contributors should:

- Write JavaScript, not TypeScript
- Use JSDoc comments for complex function signatures if helpful
- Avoid introducing `.ts` or `.tsx` files

The `tsconfig.json` provides IDE support and satisfies Plasmo's build requirements but does not enforce type-checking.

## Project Decisions

- **Keep the Plasmo root layout:** Entry files such as `background.js`, `sidepanel.jsx`, and the `assets/` directory stay at the repository root. Do not introduce a `src/` folder or relocate these files.
- **`<all_urls>` permission is required:** MV3 full-page screenshots and CORS handling depend on `<all_urls>`. We do not down-scope this permission.
- **Verbose logging is intentional:** Detailed console logs let users audit what is sent to OpenAI or Perplexity during local runs. Do not silence or gate them.
- **License viewer stays in sync:** Running `pnpm generate-licenses` refreshes both `docs/THIRD_PARTY_LICENSES.md` and `tabs/ThirdPartyLicenses.jsx`. The standard build scripts run this step automatically.
- **Secure storage only:** Persist data via `utils/secure-storage.js` (`getSecureItem`/`setSecureItem`/`removeSecureItem`). Avoid direct `chrome.storage.*` access outside that helper; if you must migrate legacy entries, keep the raw access inside the helper with a short comment.

## Before PR

Run the following before opening a pull request:

```bash
pnpm check
pnpm build
```

Once `pnpm build` finishes, load the unpacked extension and run the full smoke test (post evaluation, screenshots, profile evaluations, ZIP export, correct reports). Use `pnpm release` locally before tagging a final build; it chains the full check, build, and packaging workflow.

- **Do not commit any build/ files** - This repo is source code only

## ✅ Pull Request Process

1. **Ensure code quality**
   ```bash
   pnpm check
   ```
2. **Test your changes**
   ```bash
   pnpm dev
   ```
   - Load the extension and run the full smoke flow: Twitter profile + post evaluation, capture screenshots, ensure ZIP export succeeds
   - Verify no console errors or warnings
3. **Update documentation**
   - Document new scripts or commands
   - All user, developer and agent facing documentation and information must be reviewed and appropriately updated. That includes:
     - `README.md`
     - `CONTRIBUTING.md`
     - `AGENTS.md`
     - `docs/CODING_GUIDE.md`
     - `docs/PRIVACY.md`
     - `docs/SECURITY.md`
     - `scripts/manual-licenses.json` (see instructions on how and when to do this)
     - `components/TermsModal.jsx`
     - `tabs/uber-strafanzeiger.jsx`
     - `anzeigen-neu-generieren.jsx`
     - `sidepanel.jsx` (Check UI text components in particular info text such as `title`)
   - Add entries to `CHANGELOG.md`
4. **Open the PR**
   - **Do not commit any build/ files** - This repo is source code only
   - Use a clear, descriptive title
   - Reference related issues
   - Describe what changed and why
   - Include screenshots or recordings for UI updates

## 🧭 Code Style

- Follow [docs/CODING_GUIDE.md](docs/CODING_GUIDE.md)
- Follow the existing component and utility structure
- Keep functions focused and prefer pure helpers in `utils/`
- Add comments only when the logic is non-obvious
- Use `pnpm fix` to apply ESLint/Prettier fixes before committing

## 📁 Repository Structure

This extension uses the **Plasmo Framework** for Chrome Extension development. Understanding the structure is important for contributions:

### Directory Layout

| Directory/File  | Purpose                                  | Plasmo Convention     |
| --------------- | ---------------------------------------- | --------------------- |
| `background.js` | Service worker for background tasks      | Must be at root level |
| `sidepanel.jsx` | Side panel UI component                  | Must be at root level |
| `components/`   | Reusable React components                | Custom location       |
| `contents/`     | Content scripts injected into web pages  | Plasmo auto-detection |
| `tabs/`         | Custom HTML pages bundled with extension | Plasmo auto-detection |
| `utils/`        | Internal helper functions                | Custom location       |
| `prompts/`      | AI prompt templates                      | Custom location       |
| `scripts/`      | Build and maintenance scripts            | Custom location       |
| `styles/`       | CSS stylesheets                          | Custom location       |
| `assets/`       | Icons and images                         | **Must be at root**   |
| `docs/`         | Documentation files                      | Custom location       |

### Why This Structure?

**No `src/` directory:**  
Plasmo supports both root-level and `src/`-based structures. We chose root-level because:

- ✓ Works with Plasmo defaults without extra configuration
- ✓ No `tsconfig.json` path mapping needed
- ✓ Simpler for contributors to navigate
- ✓ Sufficient for our project size

**Root-level extension files:**  
Files like `sidepanel.jsx` and `background.js` must stay at root level (or in specific subfolders like `sidepanel/index.jsx`) because Plasmo uses **file-based routing** to automatically generate the extension manifest. Moving them breaks the build.

**`assets/` at root:**  
Plasmo's icon processing requires the `assets/` directory at project root. It cannot be moved into a `src/` folder.

**About `tsconfig.json`:**  
While a `tsconfig.json` exists in the repository, it's only required by Plasmo's build tooling—not for type-checking. This project uses JavaScript (`.js`/`.jsx`) throughout. Do not introduce TypeScript files.

### Adding New Features

**Adding a content script:**  
Create `contents/your-script.js` with Plasmo config:

```javascript
export const config = {
  matches: ["https://example.com/*"]
}
```

**Exception:** `utils/capture.js` deliberately does NOT use `export const config`.  
This script requires fresh state on each use for correct screenshot stitching, so it's dynamically injected by `handle-full-page-screenshots.js` instead of being auto-loaded. It is configured as a `web_accessible_resource` in `package.json`.

**Why it's in `utils/` not `contents/`:** The `contents/` folder is for content scripts with `export const config` that Plasmo auto-injects via manifest.json. Since `capture.js` must be dynamically injected for fresh state, it belongs in `utils/` as a utility script alongside `handle-full-page-screenshots.js`. See comments in both files for technical details.

- Do not short-circuit messages emitted by `capture.js`. The background listener has to let `utils/handle-full-page-screenshots.js` respond—otherwise the capture loop cannot advance.

**Adding a new tab page:**  
Create `tabs/your-page.jsx` with a default React export.

**Adding utilities:**

- Internal helpers → `utils/`
- Third-party libraries → Add as npm dependency via `pnpm add <package>`

### Build Output

Plasmo generates the final extension in:

- Development: `build/chrome-mv3-dev/`
- Production: `build/chrome-mv3-prod/`

The `manifest.json` is auto-generated from `package.json` and file structure.

## 🐞 Reporting Issues

Before opening an issue:

1. Search existing issues and discussions
2. Reproduce with the latest `main`
3. Provide:
   - Steps to reproduce
   - Expected vs. actual behaviour
   - Browser and OS details
   - Screenshots or logs if relevant

## 💡 Suggesting Features

- Explain the problem the feature solves
- Outline the proposed solution and alternatives considered
- Mention any new permissions or dependencies
- Attach UI mockups when available

## 🔒 Security & Privacy

- Persist data via `utils/secure-storage.js`. Avoid direct `chrome.storage.*` access.
- Never commit secrets or API keys
- Minimise requested Chrome permissions
- Validate all user-provided input
- Report vulnerabilities via the security policy (`docs/SECURITY.md`)

## 📜 Open Source Licensing & Third-Party Code

### License Requirements

This project is MIT-licensed and aims to remain **free and open for commercial use**. When contributing code:

**General principle:** Only use code with **permissive licenses** that:

- Allow modification and redistribution
- Allow commercial use without restrictions
- Do not require derivative works to use the same license (no copyleft)
- Include proper attribution requirements

**Currently accepted licenses in this project:**

- MIT, Apache-2.0, ISC, BSD (2-Clause, 3-Clause), CC0-1.0, BlueOak-1.0.0, Python-2.0, MPL-2.0
- Dual-licensed code where at least one option is permissive (e.g., MIT OR GPL-3.0)

**❌ Do not introduce:**

- Strong copyleft licenses (GPL, LGPL, AGPL) as sole license
- Non-commercial restrictions (CC-BY-NC)
- Proprietary or custom licenses without explicit commercial permission
- Any license that would prevent commercial use or require derivative works to change licensing

### Using Third-Party Code

**If you use npm/pnpm packages:**

- **Verify the license is permissive** (see acceptable list above)
- No further action needed—licenses are auto-detected via `pnpm generate-licenses`
- The script reads `package.json` and generates license documentation

**If you adapt or copy code from external sources:**

You **must** manually document it in `scripts/manual-licenses.json`. Follow this process:

1. **Verify the license is permissive** (see acceptable list above)
2. **Add an entry to `scripts/manual-licenses.json`:**

```json
{
  "MIT": [
    {
      "name": "Your Library Name",
      "versions": ["adapted"],
      "license": "MIT",
      "author": "Original Author Name",
      "homepage": "https://github.com/author/repo",
      "description": "Brief description of what was adapted",
      "licenseText": "Full license text here including copyright notice"
    }
  ]
}
```

3. **Run the license generator:**

```bash
pnpm generate-licenses
```

4. **Commit both** `scripts/manual-licenses.json` and the updated `docs/THIRD_PARTY_LICENSES.md`

### Why This Matters

- **Legal compliance:** Respects original authors' rights
- **Transparency:** Users can see all dependencies
- **Commercial viability:** Keeps the extension free for all use cases
- **Trust:** Shows we take licensing seriously

### Examples in This Project

See existing entries in `scripts/manual-licenses.json`:

- **FullCap:** Screenshot capture logic adapted from Peter Coles' work
- **Unicode Emoji List:** Data source for emoji dictionary

**Questions about licensing?** Open a discussion before submitting your PR.

## 🙌 Community

By contributing you agree to follow the `CODE_OF_CONDUCT.md`. We appreciate every improvement—small fixes, new features, tests, or documentation updates all help the project grow.

## ⚠️ Important Information for Anyone Building or Distributing This Extension

This repository contains the source code for the Chrome Extension **“Strafanzeiger”**.
The project is published under the **MIT License**.

If you decide to **build** a compiled browser extension from this code (or from modified versions of it), **you become the provider (“Anbieter”) of that software**.
If you then **distribute** the compiled extension - for example through the Chrome Web Store, or any other channel - **you assume all obligations and responsibilities of a software provider toward your end-users**.

As a provider, **you — not the authors of this repository — are responsible for, among other things**:

- verifying the **correctness, safety, and compliance** of your build, configuration, modifications, and deployed code,
- ensuring that all **third-party services** (such as OpenAI or Perplexity) are used in accordance with their terms and with applicable law,
- determining which **legal obligations** apply to your distribution model, jurisdiction, and target users,
- ensuring that all **required documents** (e.g. Terms of Use, Privacy Policy, consent flows) are correct, complete, and suitable for **your specific build**,
- handling all **user support requests, inquiries, complaints, and legal claims**,
- complying with all **software liability and consumer protection requirements**, including mandatory information duties where applicable,
- providing legally required **contact information / imprint** for your distribution,
- implementing any **additional technical, legal or organizational measures** required under local law (e.g. GDPR responsibilities, records, documentation).

These points are **examples only** and **do not constitute an exhaustive list** of your responsibilities.

Nothing in this repository — including comments, documentation, sample Terms of Use, Privacy Notes, or UI texts — constitutes **legal advice**.
The Terms of Use provided in this repository are a **non-binding sample** and may not be suitable for your version of the extension.

Before distributing the extension, you should obtain **professional legal counsel** and review all documents, configurations, and technical settings to ensure compliance with all applicable laws and regulations in your jurisdiction.

---

Despite significant effort by contributors, information provided in this repository or the compiled extension may be wrong, misleading, insufficient for your circumstances, or out of date, and should under no circumstances be taken as legal advice — consult a legal counsel if you have any questions. The software is provided “as is”, without any warranty of any kind, and you use it at your own risk (see MIT license file). Anyone who builds a compiled version — whether for personal use or for distribution to others — becomes the provider of that version and is solely responsible for its use and for compliance with applicable law.
