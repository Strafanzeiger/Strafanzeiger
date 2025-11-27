# Project Coding Guideline (Plasmo MV3, JS-only)

## 0) Scope & Goals

- **Primary goals:** Stability, readability, contributor-friendliness—**without** risking regressions in our battle-tested flows (Twitter/X lazy-load + screenshots).
- **Non-goals:** Big refactors, switching to TypeScript, or changing core loading/screenshot logic.

---

## 1) Tech Stack & Structure

- **Language:** JavaScript only (`.js` / `.jsx`). No TypeScript.
  - **Note:** A `tsconfig.json` exists for Plasmo's build tooling—not for type-checking. Do not introduce `.ts` or `.tsx` files.
- **Plasmo layout:** Keep Plasmo-special files at repo **root** (e.g., `background.js`, `sidepanel.jsx`), `assets/` at root. **No `src/` folder.**
- **Folders:**

  - `contents/` – content scripts (may export `PlasmoCSConfig`).
  - `components/` – React UI components (sidepanel, tabs).
  - `utils/` – focused helpers (pure or side-effect-light).
  - `constants/` – action/message constants (introduced gradually).
  - `prompts/` – LLM prompts & schemas.
  - `tabs/` – user-visible pages bundled with the extension (e.g., Third-Party Licenses).
  - `scripts/` – repo automation (e.g., license generator).
  - `docs/` – project docs (README fragments, licenses, guideline).

**Rationale:** Mirrors Plasmo conventions, keeps mental model simple for contributors.

---

## 2) Permissions & Privacy

- **`<all_urls>` is required** for MV3 full-page screenshots to avoid CORS issues. Do **not** remove or “optimize away.”
- **Logs are a feature:** The extension writes **detailed, local, temporary** console logs so users can audit what is sent to OpenAI/Perplexity. We **do not** down-scope prod logs.

**Rationale:** Functionality depends on these choices; transparency is part of the product.

---

## 3) Naming & Files

- **React components:** `PascalCase.jsx` (e.g., `EvaluateWarningModal.jsx`).
- **All other source files:** `kebab-case.js` (e.g., `generate-html-report.js`).
- **Constants:** `constants/messages.js` exports `MSG` object (adopted gradually).
- **Prompts/schemas:** Live in `prompts/` (e.g., `prompts.js`, `response.schema.json`).

**Do**

- Use descriptive, intention-revealing names.
- Co-locate small helpers near their consumers if they’re not reused.

**Don’t**

- Introduce new global singletons.
- Use ambiguous acronyms in filenames.

---

## 4) JavaScript Style (enforced by ESLint/Prettier)

- **Variables:** `const` by default, `let` when reassigned. **Never** `var`.
- **Equality:** Always `===`/`!==` (enable `eqeqeq`).
- **No implicit coercion** (`no-implicit-coercion`) for coercion operators like `!!`, `+`, `~`. Truthiness checks (`if (x)`) are allowed.
- **Promises:** No unhandled promises; require `catch` or `try/catch` (use `eslint-plugin-promise`).
- **Imports:** Grouped and sorted; no circular deps; avoid deep relative paths where possible.
- **Formatting:** Prettier defaults (no custom style debates).

**Snippet**

```js
// Good
const id = cryptoRandomId()
if (items.length === 0) return []

// Bad
var id = random()
if (items == 0) return
```

---

## 5) Async, Messaging & Tabs (MV3-safe)

- **Message actions:** Prefer `constants/messages.js` for action names (background first; content scripts phased in over time).
- **Background onMessage handler:**

  - Determine if the handler is async; if yes, **return `true`** to keep the channel open.
  - **Always** reply once (success or error). Never leave listeners hanging.

- **Ports:** Use stable names from constants; call `port.disconnect()` after final response; handle `onDisconnect` safely.

**Pattern (simplified)**

```js
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  let async = false
  try {
    switch (req.action) {
      case MSG.SEARCH_PROFILE:
        async = true
        doSearchProfile(req.payload)
          .then((data) => sendResponse({ ok: true, data }))
          .catch((err) => sendResponse({ ok: false, error: err.message }))
        break
      // ...other actions
      default:
        sendResponse({ ok: false, error: "Unknown action" })
    }
  } catch (e) {
    sendResponse({ ok: false, error: e.message })
  }
  return async
})
```

**Rationale:** Consistent, MV3-safe async pattern prevents leaks and flakiness.

---

## 6) Storage & secrets

- Use `utils/secure-storage.js` for all reads/writes to browser storage. Do not call `chrome.storage.*` directly outside that module.
- Store API keys, form data, toggles, and any user data only via the secure helpers (`getSecureItem`/`setSecureItem`/`removeSecureItem`).
- If you genuinely need raw storage access (e.g., migration), contain it in `utils/secure-storage.js` and add a short comment why.

---

## 7) Loading & Screenshots (Twitter/X specifics)

- **Do not** replace the proven lazy-load strategy with event-driven rewrites.
- **Delays & sequencing** are intentional; if you must touch them, keep exact values unless there’s a documented bug.
- You may add a **timeout wrapper** to cap worst-case hangs, but do not remove existing waits.

**Optional helper**

```js
function withTimeout(promise, ms = 30000) {
  return Promise.race([
    promise,
    new Promise((_, r) => setTimeout(() => r(new Error("Timeout")), ms))
  ])
}
```

**Rationale:** This flow is battle-tested on dynamic pages; smallest surface-area changes only.

---

## 8) Error Handling & Return Shapes

- Every async path must return a **single** well-shaped response:

  - Success: `{ ok: true, data }`
  - Error: `{ ok: false, error, code? }`

- **Never** throw past the message boundary.
- **Log** the error (details are user-auditable) and **sendResponse** an error object.

**Snippet**

```js
try {
  const result = await runStep(payload)
  sendResponse({ ok: true, data: result })
} catch (e) {
  console.error("runStep failed", { e })
  sendResponse({ ok: false, error: e.message })
}
```

---

## 9) Logging Policy

- **Keep detailed logs** in all builds. Users rely on them to audit model I/O.
- Prefer structured logs:

  ```js
  console.info("LLM_REQUEST", { endpoint, tokens, anonymized })
  console.info("LLM_RESPONSE", { id, usage, categories })
  console.error("PIPELINE_ERROR", { step, error: e.message })
  ```

- Redaction is **not** required (local & temporary), but avoid logging secrets (API keys).

---

## 10) Data Flow: Anonymize → LLM → Restore

- Maintain the **anonymize/restore** pipeline with a unique `_messageKey`.
- **Never** leak `_messageKey` in the final user output.
- Keep transformations in well-named helpers with short JSDoc explaining **why**.

---

## 11) Documentation & JSDoc

- **Comments language:** English for code comments/JSDoc. **German for UI strings** and user-visible text.
- **JSDoc only where helpful** (non-trivial functions, public helpers, message handlers).
- Prefer **why over what** in comments, especially around timing/ordering.

**JSDoc template**

```js
/**
 * Reads posts from the current profile timeline with lazy-load handling.
 * Why: Twitter/X loads content incrementally; we scroll & wait to reach N items.
 * @param {object} opts
 * @param {number} opts.targetCount - Desired number of posts to collect
 * @returns {Promise<Array<Post>>} Collected posts with metadata
 */
async function readTimeline({ targetCount }) {
  /* ... */
}
```

---

## 12) Licensing

- `pnpm generate-licenses` must update:

  - `docs/THIRD_PARTY_LICENSES.md`
  - `tabs/ThirdPartyLicenses.jsx` (+ CSS) for in-extension viewing

- Do not add copyleft dependencies without explicit discussion.

---

## 13) Testing & Manual QA (minimal but consistent)

- **Dev build:** `pnpm dev` → load `build/chrome-mv3-dev/`.
- **Smoke flow (must pass for PRs):**

  1. Open sidepanel.
  2. Run **analysis**: Make sure to include all components incl. analysis of posts, screenshots and profiles
  3. Verify: no unhandled errors; ZIP and HTML report created; logs look sane.

---

## 14) Git & PR Hygiene

- **Small, isolated commits.** Each commit should compile & run.
- **Commit messages:** `<type>: <what>` (e.g., `chore:`, `fix:`, `refactor:`, `docs:`).
- **No bulk renames** mixed with logic changes.
- **Before PR:** `pnpm lint` must pass (or show only allowed warnings) + smoke flow must pass.

**Examples**

```
chore: replace var with const in UUID helper
fix: guard sendResponse in error branch of SEARCH_PROFILE
refactor: extract action names to constants/messages.js (background only)
docs: add <all_urls> rationale and logging policy
```

---

## 15) “Do / Don’t” Quick Reference

**Do**

- Prefer `const`, strict equality, handled promises.
- Keep message handlers consistent; return once (success/error).
- Leave lazy-load/screenshot timing intact unless there’s a reproducible bug.
- Write short, purposeful comments (why, constraints, edge cases).

**Don’t**

- Introduce `src/` or move Plasmo files.
- Silence or reduce logs.
- Add new permissions casually.
- Break the anonymize → LLM → restore contract.

---

## 16) Lint & Enforcement (tooling snapshot)

- **ESLint** with:

  - `no-var`, `prefer-const`, `eqeqeq`, `no-implicit-coercion`
  - `plugin:promise/recommended`, `plugin:import/recommended`
  - `plugin:jsdoc/recommended` (light-touch)
  - `eslint-config-prettier`

- **Scripts:**

  - `pnpm lint` — must pass for PRs
  - `pnpm lint:fix` — safe autofixes only

- **Ignore:** `build/**`

---

## 17) Change Control (risky areas)

- Changing message names, waits, or capture order can break flows. If you must touch:

  - do it **in one small place at a time**,
  - keep values identical,
  - run the full smoke flow after each change,
  - be ready to revert the single commit.
