# AGENTS.md

> Guidelines for AI coding agents and automated tools working with this codebase.

## 1) Read the Documentation First

**Before making any changes, read these files to understand project conventions:**

1. **`docs/CODING_GUIDE.md`** – Code style, architecture decisions, and technical constraints
2. **`CONTRIBUTING.md`** – Development workflow, project structure, and contribution process

These documents contain critical information about:

- Why certain technical decisions were made (e.g., `<all_urls>` permission, logging policy)
- Which parts of the codebase are fragile and require careful handling
- Licensing requirements and third-party code usage
- Testing procedures and quality gates

## 2) Security Requirements

**Never commit secrets or expose them in code:**

- **Never commit API keys, tokens, or credentials** to the repository
- **Store any data in browser storage only via `utils/secure-storage.js`** (`getSecureItem`/`setSecureItem`/`removeSecureItem`)
- **Do not call `chrome.storage.*` directly** outside of `utils/secure-storage.js`
- **Never log API keys or secrets** – detailed logging is required for transparency, but secrets must be excluded
- Validate all user-provided input before processing

## 3) Character Encoding

**All files in this project use UTF-8 encoding.**

- Before reading or writing any file, verify your tooling supports UTF-8
- If your default environment uses a different encoding (e.g., CP1252, ANSI, Latin-1), you must either:
  - Configure your tool to use UTF-8 explicitly
  - Use a tool that defaults to UTF-8
  - Ask the user for guidance on their platform-specific UTF-8 setup
- **Critical:** German umlauts (ä, ö, ü, ß) and other non-ASCII characters must remain intact
- Test your changes by verifying special characters are not corrupted

**Common platform-specific issues:**

- Windows PowerShell 5.1 defaults to CP1252 → use PowerShell 7+ or explicit UTF-8 flags
- Some Python environments need `encoding='utf-8'` parameter
- Git may need `core.quotepath false` and proper `.gitattributes` configuration

## 4) Licensing Restrictions

**This project is MIT-licensed and must remain free for commercial use.**

- Only introduce dependencies with **permissive licenses**: MIT, Apache-2.0, ISC, BSD, CC0-1.0, BlueOak-1.0.0, Python-2.0, MPL-2.0
- **Never introduce** strong copyleft licenses (GPL, LGPL, AGPL) or non-commercial restrictions (CC-BY-NC)
- **Third-party code handling:**
  - Node packages: Licenses are automatically added to `docs/THIRD_PARTY_LICENSES.md` via `pnpm generate-licenses`
  - **Adapted external code:** You must manually document it in `scripts/manual-licenses.json` following the existing pattern, then run `pnpm generate-licenses`
- When in doubt about licensing, ask the user before proceeding

## 5) Technical Constraints

**Do not violate these architectural decisions:**

- **Language:** JavaScript only (`.js` / `.jsx`) – **never introduce TypeScript files** (`.ts` / `.tsx`)
  - A `tsconfig.json` exists for Plasmo's build tooling only, not for type-checking
- **File structure:** Keep Plasmo files at repository root (`background.js`, `sidepanel.jsx`, `assets/`)
  - **Never introduce a `src/` folder** or move these files
- **Permissions:** The `<all_urls>` permission is required for MV3 screenshots – do not remove it
- **Logging:** Detailed console logs are intentional for user transparency – do not silence them

## 6) No Personal Information (PII)

**No personal information of real individuals in code, documentation, or commits.**

- Use **"Strafanzeiger Contributors"** when attribution is needed
- Public information (GitHub links, third-party licenses, published references) is allowed
- Goal: Protect contributor privacy while maintaining accurate source attribution. Individuals must actively decide what to publish about themselves; you should never take that decision for them.

## 7) Project Language

- **Code comments:** English
- **UI strings and user-facing text:** German

## 8) Documentation Requirements

**All code changes must include corresponding documentation updates.**

### Which Documents to Update

After making changes, review and update all affected documentation:

**Developer documentation:**

- **`README.md`** – Mixed audience: non-technical overview (first section) + developer setup/contribution guide
- **`CONTRIBUTING.md`** – Developer workflow, project structure, and contribution guidelines
- **`AGENTS.md`** – This file – guidelines for AI agents
- **`docs/CODING_GUIDE.md`** – Code style, architecture decisions, and technical constraints
- **`docs/PRIVACY.md`** – Privacy policy (legal/compliance document)
- **`docs/SECURITY.md`** – Security policy and vulnerability reporting
- **`CHANGELOG.md`** – User-facing change log
- **`scripts/manual-licenses.json`** – Manual third-party license entries (see Section 4)

**User-facing content (extension UI):**

- **`components/TermsModal.jsx`** – Legal terms of use (must be factually correct)
- **`tabs/uber-strafanzeiger.jsx`** – User guide for non-technical users (includes necessary technical details about data handling)
- **`anzeigen-neu-generieren.jsx`** – UI text on how to use the tool to regenerate reports after manual changes
- **`sidepanel.jsx`** – UI text (particularly `title` and info text)

### How to Update Documentation Correctly

**Before editing any document:**

1. **Understand the document's purpose and audience:**

   - **End users** (non-technical): Need clear explanations without jargon, focus on "what" and "why"
   - **Developers**: Need technical details, architecture rationale, setup instructions
   - **Legal/compliance**: Must be factually accurate, especially regarding data handling and user rights
   - **AI agents**: Need concrete rules and constraints to follow

2. **Respect the existing structure:**

   - Read the entire document first to understand its organization
   - Identify the correct section and heading level for your changes
   - Maintain consistent heading hierarchy (don't skip levels: `##` → `####`)
   - Keep related information together

3. **Match the document's style:**

   - **Language:** Use the same language as the existing document (developer docs: English, UI text: German)
   - **Tone:** Match the formality level (technical docs vs. user-facing content vs. legal text)
   - **Detail level:**
     - User guides: Focus on practical usage, include relevant technical details (e.g., data handling)
     - Developer docs: Include implementation details, rationale, and constraints
     - Legal docs: Precise, factually correct, no ambiguity

4. **Validate accuracy:**
   - Check if your code changes invalidated existing documentation
   - Verify all examples, commands, and file paths still work
   - Ensure version numbers, feature lists, and configuration examples are current
   - **Critical for legal/user-facing docs:** Ensure claims about data handling, privacy, and functionality are truthful

**Common mistakes to avoid:**

- ❌ Adding technical implementation details to user-facing guides (unless relevant for understanding data handling)
- ❌ Putting agent-specific instructions in developer contribution guides
- ❌ Breaking document structure by inserting content at the wrong heading level
- ❌ Using English in German UI text or vice versa
- ❌ Over-explaining simple changes with paragraphs of text
- ❌ Under-explaining complex changes that affect user data or privacy
- ❌ Leaving outdated examples or instructions after changing code behavior
- ❌ **Making inaccurate claims in legal documents (TermsModal.jsx)**
- ❌ Omitting important technical details from user guides when those details affect user understanding of data handling

**When in doubt:** Ask the user where and at what level of detail to document your changes.

---

**Maintained by Strafanzeiger Contributors**
