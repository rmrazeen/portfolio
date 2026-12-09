# Rakib Mahmood Razeen — Professional SQA Portfolio

A responsive, static portfolio website for a Software Quality Assurance Engineer with 4+ years of experience across manual QA, web and mobile testing, API testing, automation, database validation, and enterprise integration delivery.

## Contents

- `index.html` — portfolio content and page structure
- `styles.css` — responsive layout, typography, light/dark themes, and visual components
- `main.js` — theme control, mobile navigation, scroll reveals, and the illustrative QA scenario runner
- `assets/` — supplied CV PDF, Playwright report screenshot, and favicon

## Run locally

You can open `index.html` directly in a browser. For a local server, run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` from this folder.

## Publish with GitHub Pages

The original archive stores the website inside the `site/` folder. If the GitHub Pages source is configured to publish from the repository root, copy the **contents** of this folder into the repository root (so `index.html` is at the published root), then commit and push. Do not leave an extra nested `site/` directory unless GitHub Pages is configured to publish from that directory.

## Before publishing

1. Confirm that the current assignment wording is accurate: **QA Harbor Ltd. (employer) → Brain Station 23 (client) → MetLife — Lifeline Plus (deployment)**.
2. Confirm the **40+ REST/gRPC APIs** highlight against your final project records. It is included from the project scope previously shared; change or remove it if your verified count differs.
3. Confirm that the CV PDF in `assets/` is the latest version you want visitors to download. Replace it with the final PDF if you have updated your CV since this archive was created.
4. Confirm that naming MetLife and Lifeline Plus publicly is permitted by your engagement terms. The project descriptions intentionally avoid proprietary code, customer data, credentials, and internal implementation specifics.
5. Review your public GitHub repositories and add any newer project links you want featured.
6. Confirm the wording of your Orderly POS contribution and the scope of the Agent Hierarchy test cases before publishing.
7. The hero avatar is an initials monogram because no separate high-resolution portrait was included. Replace it with a professional headshot when available.

## Notes

- The interactive QA scenario runner is a local simulation; it does not send requests to any live system.
- Public repository cards link to specific repositories under `github.com/rmrazeen`.
- Client work is described at a high level to avoid exposing confidential implementation details.

## Latest content update

- Homepage hero redesigned with a dotted background, compact skills, employment/deployment metadata, and a terminal-style QA coverage snapshot. The terminal is labelled illustrative and does not claim a live execution result.
- MetLife — Lifeline Plus experience expanded with functional and regression testing, Playwright REST API automation, API validation, Agent Hierarchy test case design, reconciliation, and release support.
- 3S experience now includes Orderly restaurant POS / operations QA, plus Prokriyon retail POS and Dokane web POS.
- The CV PDF has intentionally been retained as the original supplied file; replace it when the resume itself is updated.
