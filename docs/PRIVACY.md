# Privacy Policy

Last updated: 2025-11-10

## Overview

Strafanzeiger is a browser extension designed to help users collect evidence and generate reports locally. The project prioritises privacy by processing all data on your device and avoiding the collection or transmission of personal data to servers controlled by the project maintainers or any third parties. You may choose to activate AI services from OpenAI to perform AI-based analyses of social media posts and Perplexity to perform AI-based web searches. In this case, the relevant data for the respective service is shared directly from your Chrome extension with the corresponding service’s API and processed on their servers under their terms and conditions.

## Who Is Responsible for Your Data?

**You are the data controller** when using this extension. The extension processes data locally on your device under your control. The project maintainers do not collect, store, or process your personal data or the personal data of any other person.

## Data Collection & Storage

- **No Tracking:** The extension does not track user behaviour, usage analytics, or telemetry.
- **Local Storage Only:** Configuration such as API keys, address data, and form inputs are stored using the browser's local extension storage. This storage is confined to your device and never transmitted to project maintainers.
- **At-rest encryption:** Any data stored in your browser storage (incl. API keys, PII in form fields, or temporarily stored artifacts such as report screenshots) is encrypted with installation-specific keys before it is written. This deters automated scanners, storage dumps, and casual access; targeted attacks (e.g. with storage and code access or malware in a running browser) might still be able to extract it.
- **No Remote Storage:** The extension does not sync, upload, or transmit your data to any servers controlled by project maintainers.
- **Third party AI Services** If you choose to activate AI services from OpenAI or Perplexity you choose to share data with these services in order to perform their tasks. The data is shared directly from the Chrome extension to the APIs of these services and is processed on their respective servers under their terms and conditions.

## Processing of Third-Party Data

When you use the extension to analyse content on X (formerly Twitter):

- **Tweet content and profile data** are processed locally in your browser for analysis and evidence collection
- **Sharing third-party data with AI services** During automated analysis, third-party usernames and tweet URLs are anonymized before being sent to OpenAI services. Tweet text remains unmodified. If you choose to manually trigger an analysis of a tweet, the data will be sent to OpenAI as you provided it, so you might need to anonymise it yourself.
  If you choose to use Perplexity to research user profiles online, the available profile data will be send to Perplexity servers as a basis for the search but not the context of the tweet.
- **Screenshots and report data:** Screenshots are captured locally and saved together with report data directly to your downloads folder.
- **No transmission to maintainers:** This data is never transmitted to or stored by project maintainers or third-partys (other then the AI services you activate).

## Permissions

Due to Chrome extension Version 3 restrictions, the extension requests `<all_urls>` permission to autonomously capture full-page screenshots without running into cross-origin restrictions.

All processing happens locally. No browsing data is uploaded or stored remotely.

## Browser Console Logs

For debugging and transparency purposes, the extension writes detailed logs to the browser console (accessible via F12). These logs may include:

- Processed data, including potentially personal information
- Content exchanged with API providers such as API requests and responses but no API-keys.

**Important:** These logs are:

- Stored only locally in your browser session
- Automatically deleted when you close the browser
- Never transmitted or stored beyond your local browser
- Provided for transparency so you can audit what is sent to AI services

Avoid sharing console logs publicly without reviewing them, as they may contain sensitive information.

## Optional Third-Party API Services

When you enable optional AI integrations by providing API keys:

### OpenAI API

- **Direct connection:** Requests are sent directly from your browser to OpenAI
- **Data sent:** During automated analysis: OpenAI will receive you background information and instructions, your tweets and for third-parties the tweet texts and anonymized usernames/URLs
  If you analyze a tweet manually: OpenAI will receive you background information and instructions, the full information you provide about the third party post, including any non-anonymised usernames or URLs.
- **Your responsibility:** Review OpenAI's privacy policy and terms of service
- **API key storage:** Encrypted storage in your browser's local storage

### Perplexity API

- **Direct connection:** Requests are sent directly from your browser to Perplexity
- **Data sent:** A search queries for additional public information about an account. This query contains the data that you provided manually about the profil or that was read from the public user profile during automated analysis. It does not contain any reference to the tweets of that user.
- **Your responsibility:** Review Perplexity's privacy policy and terms of service
- **API key storage:** Encrypted storage in your browser's local storage

**Data transfer to third countries:** When using OpenAI or Perplexity, personal data may be transferred to the USA or other countries. These transfers are governed by the respective providers' data protection agreements.

**No proxying:** Project maintainers do not proxy, intercept, or store these API requests. The connection is directly between your browser and the service provider.

## Generated Reports and Downloads

- **ZIP files** containing screenshots, report drafts, and metadata are generated locally and downloaded to your device.
- **No automatic upload:** Generated files remain on your device unless you manually share them
- **Your responsibility:** You are responsible for securing and deleting downloaded files
- **Deletion:** When a Report zip file is downloaded the zip file is deleted form the browsers storage. Downloaded files are not automatically deleted when you uninstall the extension.

## Data Retention and Deletion

### Extension Data

- **Local storage:** Clear at any time through browser settings or by uninstalling the extension
- **Uninstalling:** Removes all extension data from your browser

### Downloaded Files

- **Not automatically deleted:** Files you downloaded through the extension remain on your device
- **Your responsibility:** You must manually delete these files and folders

### Console Logs

- **Automatic deletion:** Deleted automatically when you close your browser
- **No persistence:** Never stored permanently or transmitted

## Your Rights

As the data controller for your use of this extension, you control:

- **Access:** You can review all locally stored data through browser developer tools
- **Deletion:** You can delete extension data by uninstalling or clearing browser data
- **Portability:** Generated reports are in standard formats ( TXT, PNG, html)

For data processed by third-party API providers (OpenAI, Perplexity), consult their respective privacy policies regarding your rights.

## Data Security

- All processing happens locally in your browser
- All date (including API keys) is encrypted before it is stored in your browser's local storage
- No data is transmitted to servers controlled by project maintainers or third-partys (other then the AI services you activate).
- Generated reports are saved directly to your device

**Your responsibility:** Protect your API keys and review generated reports before sharing them externally.

## Changes to This Policy

This policy may be updated as the extension evolves. Significant changes will be documented in:

- The project's `CHANGELOG.md`
- GitHub release notes
- This document's "Last updated" date

## Contact

For privacy questions or concerns:

- Open an issue on GitHub
- Email: strafanzeiger@tutamail.com
- For security issues, follow the process in `docs/SECURITY.md`

## Legal Basis & Compliance

This extension is an open-source tool provided without commercial purpose under the MIT License. Users are responsible for ensuring their use complies with applicable laws (GDPR, German data protection law, etc.) and the terms of service of platforms they analyze (X.com) and APIs they use (OpenAI, Perplexity).

---

Despite significant effort by contributors, information provided in this repository or the compiled extension may be wrong, misleading, insufficient for your circumstances, or out of date, and should under no circumstances be taken as legal advice — consult a legal counsel if you have any questions. The software is provided “as is”, without any warranty of any kind, and you use it at your own risk (see MIT license file). Anyone who builds a compiled version — whether for personal use or for distribution to others — becomes the provider of that version and is solely responsible for its use and for compliance with applicable law.
