# Strafanzeiger Chrome Extension

![Strafanzeiger Extension Interface](docs/images/Strafanzeiger_SAMPLE.png)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Strafanzeiger is a browser extension that helps document posts on X (formerly Twitter) that may violate German law and assists in preparing draft reports for submission to authorities. The tool is designed to support victims and witnesses of online harassment by streamlining evidence collection and drafting of criminal complaints for legal prosecution.

**This repository contains the source code and supporting documentation under an open-source MIT license.**

---

## Table of Contents

- [What This Tool Does (and Doesn't Do)](#what-this-tool-does-and-doesnt-do)
- [Who Should Use This](#who-should-use-this)
- [Quick Start Guide](#quick-start-guide)
- [Troubleshooting Guide](#troubleshooting-guide)
- [Privacy & Security](#privacy--security)
- [Support](#support)
- [License](#license)
- [Important Information for Distributors](#important-information-for-anyone-building-or-distributing-this-extension)
- [Developer Documentation](#developer-documentation)

---

## What This Tool Does (and Doesn't Do)

**Strafanzeiger helps you:**

- Document potentially illegal content on X with screenshots and metadata
- Generate drafts for criminal complaints based on collected evidence
- Organize evidence in a structured format for legal review

**Important limitations:**

- This tool creates **drafts and templates**, not final legal documents
- Generated content requires review by you or legal counsel before submission
- The tool does not provide legal advice or guarantee legal outcomes
- AI-assisted analysis may contain errors

**Always review all generated content carefully. You are responsible for the accuracy and appropriateness of any reports you submit to authorities.**

---

## Who Should Use This

This tool is designed for:

- Individuals who want to report potentially illegal content on X to German authorities
- Victims of online harassment seeking to document evidence systematically
- Journalists, public figures, and others private individuals facing coordinated online attacks
- Witnesses who want to assist in documenting potential violations of German law

**Note:** If you're experiencing an acute crisis or immediate threat, consider reaching out to support organizations such as HateAid, Weißer Ring, Telefonseelsorge or a lawyer before starting the documentation process. This tool is designed to assist with evidence collection, not to replace professional support services or give legal advice.

---

**If you want to use the extension directly:** Follow the Quick Start Guide below - no technical knowledge required.

**If you're a developer:** Skip to the [Developer Documentation](#developer-documentation) section.

---

## Quick Start Guide

This guide walks you through generating (building) and installing the extension on your computer. The process requires basic command-line usage but no programming experience.

### Step 1: Install Node.js

Node.js is required to build the useable extension from the provided source code.

**Windows:**

1. Go to https://nodejs.org/en/download/
2. Download the Windows Installer (.msi) - choose the "LTS" version (typically preselected)
3. Run the downloaded file and click "Next" through the installer
4. Close and reopen your terminal window after installation (or restart your computer if that doesn't work)

**macOS:**

1. Go to https://nodejs.org/en/download/
2. Download the macOS Installer (.pkg) - choose the "LTS" version (typically preselected)
3. Run the downloaded file and follow the installation steps
4. Close and reopen your terminal window after installation (or restart your computer if that doesn't work)

### Step 2: Open the Terminal (Command Line)

**Windows:**

- Press the Windows key and type `cmd` into the search field
- Click on "Command Prompt" or "PowerShell"
- A black window will open where you can type commands

**macOS:**

- Press `Cmd + Space` to open Spotlight
- Type `terminal` and press Enter
- A window will open where you can type commands

### Step 3: Enable Corepack

In the terminal window, type these two command lines and press Enter after each one:

```bash
npm install -g corepack
corepack enable
```

**What does this do?**
These commands install and activate Corepack, which automatically manages the correct version of pnpm (the package manager for this project). Corepack ensures you're using exactly the right version of pnpm that this project needs, without you having to install or update it manually. You only need to run these commands once on your computer.

**Important:** You can run these commands from any folder. This is a one-time setup. If you see "already installed" or similar messages, that's fine - it means Corepack was already present.

### Step 4: Download the Extension Code

**If you're comfortable with Git:**

1. Navigate to where you want to store the extension. E.g.:

   - Windows: `cd C:\Users\YourName\Documents`
   - macOS: `cd ~/Documents`

2. Clone the repository:

```bash
git clone https://github.com/Strafanzeiger/Strafanzeiger.git
cd Strafanzeiger
```

**If you prefer downloading a ZIP file:**

1. Go to https://github.com/Strafanzeiger/Strafanzeiger
2. Click the green "Code" button
3. Click "Download ZIP"
4. Extract the ZIP file to a folder on your computer (e.g., `C:\Users\YourName\Strafanzeiger` on Windows or `~/Strafanzeiger` on Mac)
5. Remember where you saved this folder

### Step 5: Open Terminal in the Project Folder

**Windows:**

1. Open File Explorer and navigate to the folder where you extracted/cloned the extension
2. Click on the address bar at the top (where it shows the folder path)
3. Type `cmd` and press Enter
4. A command prompt window will open showing the path of the folder you selected

**macOS:**

1. Open Finder and navigate to the folder where you extracted/cloned the extension
2. Right-click the folder and select "New Terminal at Folder"
3. A terminal will open in that folder

### Step 6: Install Dependencies

In the terminal window, type:

```bash
pnpm install
```

This downloads all required libraries and tools you need for the extension to work and will save them in your extension folder. It will take 1-2 minutes depending on your internet speed.

**What you'll see:**

- Text scrolling by as packages are downloaded (this is normal)
- A completion message when done
- Warnings (yellow text) are usually fine; errors (red text) indicate a problem

### Step 7: Build the Extension

In the same terminal window, type:

```bash
pnpm build
```

This compiles the extension into a format Chrome can run. The process takes 30-60 seconds.

**Output location:** `build/chrome-mv3-prod/`

**If something goes wrong:** Try `pnpm build:clean` to remove old files and rebuild fresh.

### Step 8: Install the Extension in Chrome

**8.1: Open Chrome's Extension Manager**

1. Open Google Chrome
2. Click the puzzle piece icon (🧩) in Chrome's toolbar (top-right, next to the address bar)
3. At the bottom of the dropdown, click the settings icon (⚙️) next to "Manage extensions" / "Erweiterungen verwalten"

**8.2: Enable Developer Mode**

1. Look in the top-right corner of the Extensions page
2. Find the toggle switch labeled "Developer mode" ("Entwicklermodus" in German)
3. Click it to turn it ON (should turn blue)

**8.3: Load Your Extension**

1. Click "Load unpacked"
2. Navigate to your project folder
3. Go into the `build` sub-folder
4. Select the `chrome-mv3-prod` folder
5. Click "Select Folder" (Windows) or "Open" (macOS)

**8.4: Verify Installation**

You should now see "Strafanzeiger" in your list of extensions. The extension is installed and ready to configure.

### Step 9: Open the Extension

1. **Navigate to X (Twitter):**

   - Open a new tab and go to https://x.com
   - Log in if you haven't already

2. **Open the extension:**

   - Click the puzzle piece icon (🧩) in Chrome's toolbar (top-right, next to the address bar)
   - Find "Strafanzeiger" in the dropdown menu
   - Click on "Strafanzeiger"

3. **First-time behavior (normal Chrome quirk):**

   - **The first time only:** When you click "Strafanzeiger," the menu closes but nothing appears - this is how Chrome's side panel works on first use
   - Click the puzzle piece icon (🧩) again and select "Strafanzeiger" a second time
   - The panel will now open on the right side of your browser
   - From now on, it will open immediately with a single click

4. **Pin the extension (optional but recommended):**
   - Click the puzzle piece icon
   - Find "Strafanzeiger" and click the pin icon (📌) next to it
   - The Strafanzeiger icon will now appear directly in your toolbar for quick access

### Step 10: Using the Extension

Before you can start documenting posts, you need to complete the initial setup:

1. **Accept the Terms of Use:**

   - The extension will show you the Terms of Use on first launch
   - Click the button at the bottom to accept and continue

2. **Setup the Extension**
   - Click the information icon (ⓘ) in the extension panel to open the user guide
   - Follow the instructions under "Erste Schritte" (Getting Started) to learn how to setup the extension

**You're now ready to use Strafanzeiger!** Navigate to posts on X/Twitter to start documenting evidence.

---

## Troubleshooting Guide

This section covers common issues you might encounter during installation. Find the problem that matches yours and follow the suggested solutions.

### Node.js Installation Problems

**Issue: Installer requires administrator permissions**

The Node.js installer typically requires administrator permissions. If the installation fails or asks for a password:

1. **If you have administrator rights:** Run the installer as administrator

   - Windows: Right-click the installer → "Run as administrator"
   - macOS: Enter your admin password when prompted

2. **If you don't have administrator rights:** Ask your system administrator for permission to install Node.js. Installing development tools may require approval or could be subject to your organization's IT policies.

3. **Alternative for personal computers: Portable Node.js** (Windows only)

   - Download the "Windows Binary (.zip)" instead of the installer from https://nodejs.org/en/download/
   - Extract the ZIP file to a folder you have write access to (e.g., `C:\Users\YourName\Programs\nodejs`)
   - Add the extracted folder to your PATH environment variable:
     - Windows: Search for "Environment Variables" or "Umgebungsvariablen für dieses Konto bearbeiten" in Windows Start
     - Click "Environment Variables for your account"
     - Under "User variables", select "Path" → click "Edit"
     - Click "New" and add the path to your extracted Node.js folder
     - Click OK on all dialogs
   - Restart your terminal and verify: `node --version`

   **Note:** Using portable Node.js, the `npm install -g corepack` command in Step 3 should install to your user directory automatically.

### Command Not Found Errors

**Issue: "node: command not found" or "npm: command not found"**

This means Node.js isn't properly installed or not in your PATH.

1. **Verify Node.js installation:**

```bash
   node --version
```

Should show a version number like v22.11.0

2. **If the command fails:** Return to Step 1 and reinstall Node.js. Make sure to restart your computer after installation.

3. **If using portable Node.js:** Verify you added the correct path to your environment variables (see Step 3 alternative above).

**Issue: "pnpm: command not found"**

This means Corepack isn't properly set up.

1. **Run both Corepack commands again:**

```bash
   npm install -g corepack
   corepack enable
```

2. **Verify Corepack is installed:**

```bash
   corepack --version
```

Should show a version number (e.g., 0.32.0)

3. **Verify pnpm is available:**

```bash
   pnpm --version
```

Should show version 9.12.1 or similar

4. **If still not working:** Close your terminal completely and open a new one, then try `pnpm --version` again.

### Dependency Installation Problems

**Issue: "pnpm install" fails or shows errors**

1. **Check your internet connection:** The command downloads packages from the internet

2. **Try again with a clean start:**

```bash
   rmdir /s node_modules     # Windows
   rm -rf node_modules       # macOS/Linux
   pnpm install
```

3. **Check folder permissions:** Make sure you have write access to the project folder

### Build Problems

**Issue: "pnpm build" fails**

1. **Make sure you're in the correct folder:**

```bash
   dir      # Windows - should show package.json
   ls       # macOS/Linux - should show package.json
```

If you don't see `package.json`, navigate to the Strafanzeiger folder (review Step 5).

2. **Verify dependencies are installed:**

```bash
   pnpm install
```

Make sure this completes without errors before trying to build.

3. **Try a clean build:**

```bash
   pnpm build:clean
```

**Issue: "dependencies is not iterable" error during build**

This usually means the dependency installation was incomplete.

1. **Delete node_modules and reinstall:**

```bash
   rmdir /s node_modules     # Windows
   rm -rf node_modules       # macOS/Linux
   pnpm install
   pnpm build
```

### Extension Loading Problems

**Issue: "This directory is not an extension" error**

You selected the wrong folder in Step 8.3.

- Make sure you navigate into the `build` folder first
- Then select the `chrome-mv3-prod` folder (not the main project folder)
- The correct path looks like: `.../Strafanzeiger/build/chrome-mv3-prod/`

**Issue: Can't find the build folder**

The build process didn't complete successfully.

1. **Go back to Step 7 and run:**

```bash
   pnpm build
```

2. **Wait for it to complete** (30-60 seconds) - you should see messages about the build finishing

3. **Check the folder exists:**

```bash
   dir build\chrome-mv3-prod     # Windows
   ls build/chrome-mv3-prod      # macOS/Linux
```

**Issue: Extension appears in Chrome but doesn't work**

1. **Remove and reload the extension:**

   - Go to `chrome://extensions`
   - Find Strafanzeiger and click the trash icon to remove it
   - Follow Step 8 again to load it fresh

2. **Check for error messages:**
   - On the extension card in `chrome://extensions`, look for red error text
   - Click "Errors" if shown to see what went wrong

### Extension Usage Problems

**Issue: Nothing happens when clicking the extension icon**

Remember: The very first time you click the extension after installation, the menu will close and nothing happens. This is normal Chrome behavior for side panel extensions.

- Click the puzzle icon (🧩) and select Strafanzeiger a second time
- After this first "activation," it will open immediately every time

**Issue: Panel opens but shows blank/white screen**

1. **Refresh the page** you're on and try opening the extension again

2. **Check you're on a web page:** The extension needs a page context to work

3. **Try opening it on X/Twitter:** Go to https://x.com and open the extension there

**Issue: Can't find the extension icon**

- Click the puzzle piece icon (🧩) in Chrome's toolbar
- Find "Strafanzeiger" in the dropdown
- Click the pin icon (📌) next to it to pin it to your toolbar for easy access

---

## Privacy & Security

- **Local Processing:** All analysis, screenshots, and report generation occur inside your browser - except for the processing of data you choose to send directly to OpenAI or Perplexity.
- **No Tracking:** The extension collects no telemetry or analytics
- **Optional AI:** OpenAI or Perplexity integrations are optional and operate directly between your browser and the provider
- **Your Data:** All generated files remain on your device until you choose to share them
- **At-rest encryption:** Any data stored in your browser storage (incl. API keys, PII in form fields, or temporarily stored artifacts such as report screenshots) is encrypted with installation-specific keys before it is written. This deters automated scanners, storage dumps, and casual access; targeted attacks (e.g. with storage and code access or malware in a running browser) might still be able to extract it.

### Permissions

The extension requests `<all_urls>` permission to capture full-page screenshots and gather evidence without cross-origin restrictions. All processing happens locally—no browsing data is uploaded or stored remotely.

For details, read the [Privacy Policy](docs/PRIVACY.md) and [Security Policy](docs/SECURITY.md).

### Development dependencies and GitHub security alerts

This project uses the Plasmo / Parcel / esbuild toolchain for development.  
Some GitHub alerts refer to vulnerabilities in development-only packages.

The final MV3 extension built via `pnpm build` is a static bundle without any dev-server or tooling functionality.  
It includes only the Parcel runtime loader and license texts (as plain text), but none of the dev-server code paths referenced by the alerts.

See `docs/SECURITY.md` for full details.

---

## Support

- **Issues:** Use GitHub Issues for bug reports or feature requests
- **Discussions:** Share ideas or ask questions in GitHub Discussions
- **Security:** Follow the instructions in [docs/SECURITY.md](docs/SECURITY.md) for responsible disclosure

---

## License

This project is licensed under the [MIT License](LICENSE).

---

## Important Information for Anyone Building or Distributing This Extension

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

---

# Developer Documentation

This section is for developers who want to contribute to the project or understand its technical structure.

## Project Structure

This extension uses the [Plasmo Framework](https://docs.plasmo.com/framework) for Chrome Extension development:

```
project-root/
├── background.js            # Service worker (root-level per Plasmo convention)
├── sidepanel.jsx            # Side panel UI (root-level per Plasmo convention)
├── components/              # Shared React components
├── contents/                # Content scripts (injected into web pages)
├── tabs/                    # Custom tab pages bundled with extension
├── utils/                   # Internal helper functions
├── prompts/                 # Prompt templates for AI interactions
├── scripts/                 # Build and maintenance scripts
├── styles/                  # CSS stylesheets
├── assets/                  # Icons and static resources (must be in root)
├── docs/                    # Documentation (privacy, security, licenses)
└── package.json             # Includes manifest configuration
```

**Why no `src/` directory?**  
Plasmo works with both root-level and `src/`-based structures. We use the simpler root-level approach as it requires no additional `tsconfig.json` configuration and follows Plasmo's default conventions out-of-the-box.

**Key Plasmo conventions:**

- Extension pages (`sidepanel.jsx`, `popup.jsx`, etc.) must be at root or in named subfolders
- `background.js` stays at root (only moves to `background/index.js` when using Plasmo's Messaging API)
- `assets/` must remain at root for automatic icon processing
- Content scripts go in `contents/` with optional `PlasmoCSConfig` exports

## Common Developer Commands

```bash
pnpm dev                # Development mode with auto-rebuild
pnpm dev:clean          # Clean start in development mode
pnpm build              # Production build
pnpm build:clean        # Clean production build
pnpm check              # Run all quality checks (clean, licenses, lint)
pnpm generate-licenses  # Update third-party license files
pnpm lint               # Check code style
pnpm fix                # Auto-fix linting and formatting issues
```

### Development Mode

If you're planning to modify the code, use development mode instead of the production build:

```bash
pnpm dev
```

**What does this do?**
Creates a development version that automatically rebuilds when you change code files. The output goes to `build/chrome-mv3-dev/`.

When loading the extension in Chrome, select `build/chrome-mv3-dev/` instead of `chrome-mv3-prod/`.

**After Making Changes:**

- Click the circular reload icon (🔄) on the Strafanzeiger extension card in `chrome://extensions` to load your updates
- No need to remove and re-add the extension

**Clean Development Start:**
If you need a fresh start, run `pnpm dev:clean` to purge previous build artifacts before launching dev mode.

### Developer Health Check

Run `pnpm check` to clear build caches, refresh the license inventory, run ESLint, and verify Prettier formatting. When this command passes, the codebase is ready for a clean build.
If `pnpm check` reports issues, try `pnpm fix`. This auto-fixes most linting and formatting problems. Review the changes before committing.

## Contributing

We welcome contributions! Review the guidelines in [CONTRIBUTING.md](CONTRIBUTING.md) and follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Viewing Third-Party Licenses

make sure you run

```bash
pnpm generate-licenses
```

to auto ensure an the third-party license files are up to date. they are automatically generated based on the managed packages used in this project as well as licenses listed under scripts/manual-licenses.json.

You can read the markdown version under `docs/THIRD_PARTY_LICENSES.md`. The html version is stored under `tabs/ThirdPartyLicenses.jsx` and can be accessed through the extensions UI through a link in the terms of use and the user guid.

---

Despite significant effort by contributors, information provided in this repository or the compiled extension may be wrong, misleading, insufficient for your circumstances, or out of date, and should under no circumstances be taken as legal advice — consult a legal counsel if you have any questions. The software is provided “as is”, without any warranty of any kind, and you use it at your own risk (see MIT license file). Anyone who builds a compiled version — whether for personal use or for distribution to others — becomes the provider of that version and is solely responsible for its use and for compliance with applicable law.
