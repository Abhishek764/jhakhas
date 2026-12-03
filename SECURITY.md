# Security policy

## Supported versions

Only the latest release and the production site at [jhakhas-fm.vercel.app](https://jhakhas-fm.vercel.app) get fixes.

## Reporting a vulnerability

Please report security problems privately through GitHub: open the repository's **Security** tab and choose **Report a vulnerability** ([direct link](https://github.com/Abhishek764/jhakhas/security/advisories/new)). Do not open a public issue.

Include what you found, how to reproduce it, and what an attacker could do with it. You should hear back within a week. Once a fix is deployed, the advisory is published with credit unless you ask otherwise.

## Scope

Jhakhas is a static site: it has no accounts, stores no personal data and hosts no audio (songs play through YouTube's embedded player). Useful reports include script injection through catalog data, problems in the service worker, and vulnerable dependencies that are reachable in production.
