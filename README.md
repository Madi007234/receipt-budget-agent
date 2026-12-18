# Receipt Budget Agent

Compare spending in two periods, spot increases by category, and see how much of each budget is left. Import a CSV or run the included example. The app runs locally and has no npm dependencies.

## Quick start

### Windows (PowerShell or File Explorer)

1. Install **Node.js 22 or newer**, then open a new PowerShell window. Check `node --version` and `npm --version`.
2. On GitHub choose **Code → Download ZIP**, then right-click the downloaded file and choose **Extract All**. Open the extracted folder that contains `package.json`.
3. Double-click `START-WINDOWS.cmd`, or open PowerShell in that folder and run `npm.cmd start`. No `npm install` is required.
4. Open **http://127.0.0.1:3091**, select **Load sample**, then **Run workflow**. Select **Export JSON** to save the result.
5. Press **Ctrl+C** in the terminal to stop the server.

### macOS / Linux (or Git on Windows)

```bash
git clone https://github.com/Madi007234/receipt-budget-agent.git
cd receipt-budget-agent
npm start
```

Open **http://127.0.0.1:3091**. The server listens only on localhost.

### Run without a browser

From the project folder:

```bash
node src/cli.js examples/input.json
node src/cli.js examples/input.json > my-report.json
node --test
```

To analyze your data, copy `examples/input.json`, edit the copy in a text editor, then pass its path to the same CLI command. In PowerShell, use `npm.cmd test` if script policy blocks `npm.ps1`.

### Если запускаешь впервые

Распакуй ZIP и открой папку с `package.json`. Запусти `START-WINDOWS.cmd` или `npm.cmd start`, открой **http://127.0.0.1:3091**, нажми **Load sample → Run workflow**. Для запуска без браузера: `node src/cli.js examples/input.json`.

### Troubleshooting

- **Node is not recognized:** verify the installation in a fresh terminal.
- **Cannot find package.json:** switch to the project folder, not the ZIP or its parent directory.
- **Port already in use:** stop the previous server with Ctrl+C, or choose a different localhost port: `$env:PORT='3190'; npm.cmd start` (PowerShell), or `PORT=3190 npm start` (macOS/Linux). Then open `http://127.0.0.1:3190`.
- **Invalid JSON:** use double quotes around keys and strings, and remove trailing commas.

## Set category budget caps

Enter an optional JSON object in **Optional category caps in KZT**. Category labels are trimmed and case-sensitive, so use the same labels as the entries. Example:

```json
{"Electricity":7000,"Internet":5500,"Transport":5000}
```

For each capped category, the report shows **within**, **at limit**, or **over**, and the amount remaining or overspent. Unused capped categories show zero spending, and unlisted categories have no cap. A cap of zero is valid. The **Alerts** count still tracks positive increases against prior spending, while **Over budget** is a separate count. JSON exports contain each category's budget and spending fields.

For CSV import use `category,period,amount` headers and `current` or `prior` in the period column. Set budget caps separately after import, or follow the [complete JSON example](examples/input.json).

## What the output looks like

The example totals 17,300 KZT. Electricity rose by 28.81% and is 600 KZT over its cap, while Internet is exactly at its cap. Open the [report walkthrough](docs/example-report.md) or compare the [sample input](examples/input.json) and [raw output](examples/report.json). From the browser, **Export JSON** saves the current result.

## Optional local AI explanation

You do not need Ollama to run a report. If you want a second look at the results, start Ollama on your computer, set `ATLAS_OLLAMA_MODEL` to the name of an installed model, and restart the app. Run your report, then select **Explain with local Ollama**. Check its suggestions against the report.

**Optional OCR.** Install Tesseract locally and make it available on PATH. Run `npm run cli -- extract-text path/to/receipt.png` to extract text for manual review. Create the CSV rows yourself before importing them.

## Boundaries and data

KZT is the reporting unit. The report uses only the numbers you enter. It is not financial advice. Optional OCR needs a local Tesseract installation and does not parse receipt rows automatically. The Node server listens only on loopback. The app does not upload reports.

## Tests

```bash
npm test
npm run test:coverage
```

Tests cover the bundled report, invalid input, the CLI, browser assets, and the local API. The provider tests use mock data and do not need credentials or a network connection. GitHub Actions runs on Windows and Linux with Node.js 22 and 24.

| Path | Purpose |
|:--|:--|
| `src/agents/receipts.js` | Deterministic analysis engine |
| `src/server.js`, `static/` | Loopback-only web workbench |
| `src/cli.js` | Scriptable JSON report |
| `examples/` | Reproducible input and output |
| `tests/` | Workflow tests and integration checks |

[MIT license](LICENSE)
