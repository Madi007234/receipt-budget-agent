<p align="center"><img src="docs/cover.svg" alt="Receipt Budget Agent project banner" width="1080"></p>

<p align="center">
 <a href="#quick-start">Quick start</a> · <a href="docs/example-report.md">Example report</a> · <a href="#tests">Tests</a> · <a href="LICENSE">MIT license</a>
</p>

# Receipt Budget Agent

**See what actually drove the monthly change.** Compare current and prior receipt records by category. The workbench flags percentage changes and keeps the totals tied to the supplied rows.

> **At a glance:** Personal finance tooling · Node.js 22+ · zero npm dependencies · local browser UI, JSON API and CLI.

## Quick start

Use **Code → Download ZIP** and extract the project, or clone it:

```bash
git clone https://github.com/Madi007234/receipt-budget-agent.git
cd receipt-budget-agent
npm start
```

Open **http://127.0.0.1:3091**, choose **Load sample**, and select **Run workflow**. On Windows, you can also double-click `START-WINDOWS.cmd`. No `npm install` is required.

Import a CSV with category, period and amount, set the alert threshold and inspect the report.

```bash
npm run cli -- examples/input.json
```

## What the output looks like

The example totals 17,300 KZT and flags a category increase of 28.81%. Open the [report walkthrough](docs/example-report.md) or compare the [sample input](examples/input.json) and [raw output](examples/report.json). From the browser, **Export JSON** saves the current result.

## Optional local AI explanation

The base report is deterministic and does not use a model. For a separate explanation, run Ollama locally, set `ATLAS_OLLAMA_MODEL` to a model you already installed, and restart the app. Then select **Explain with local Ollama** after running a report. The explanation is separate from the findings; verify suggestions before relying on them.

**Optional OCR.** Install Tesseract locally and make it available on PATH. Run `npm run cli -- extract-text path/to/receipt.png` to extract text for manual review. Create the CSV rows yourself before importing them.

## Boundaries and data

KZT is the reporting unit. This is arithmetic from supplied records, not financial advice or bookkeeping. Optional OCR needs a local Tesseract installation and does not parse receipt rows automatically. The Node server listens only on loopback. Reports are not automatically uploaded; labeled optional connectors are the exception and use only the inputs noted in the interface.

## Tests

```bash
npm test
npm run test:coverage
```

Tests cover the bundled report, invalid input, the CLI, browser assets, and the local API. Integration tests for optional providers use mocked responses; no credentials or outbound provider action are required. GitHub Actions runs on Windows and Linux with Node.js 22 and 24.

| Path | Purpose |
|:--|:--|
| `src/agents/receipts.js` | Deterministic analysis engine |
| `src/server.js`, `static/` | Loopback-only web workbench |
| `src/cli.js` | Scriptable JSON report |
| `examples/` | Reproducible input and output |
| `tests/` | Workflow tests and integration checks |

[MIT license](LICENSE)
