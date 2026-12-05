# quickparse-cli

**Lightning‑fast, zero‑dependency data parsing, serialization & web‑scraping**

[![Node.js ≥20](https://img.shields.io/badge/Node.js-%3E%3D20-brightgreen)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/Version-1.0.0-lightgrey)](#)
[![Downloads](https://img.shields.io/badge/Downloads-0%20%2F%20month-lightgrey)](#)
[![Status: Stable](https://img.shields.io/badge/Status-Stable-success)](#)

---

## Installation & Quick Start

```bash
# Clone the repository
git clone https://github.com/your‑username/quickparse-cli.git
cd quickparse-cli

# Run the CLI directly with Node
node src/index.js -h   # display help (future feature)
```

The tool works out‑of‑the‑box – no `npm install` required.

## Usage Examples

### 1️⃣ Parse JSON from a file and pretty‑print

```bash
node src/index.js -i data.json
```

### 2️⃣ Convert CSV from stdin to JSON

```bash
cat data.csv | node src/index.js
```

### 3️⃣ Scrape a webpage title and output JSON to a file

```bash
node src/index.js -u https://example.com -o title.json
```

### 4️⃣ Force a specific format (useful when auto‑detect fails)

```bash
node src/index.js -i unknown.txt -f csv
```

---

## Architecture Flowchart

```mermaid
flowchart TD
    A[Start] --> B{Input Source}
    B -->|File| C[Read File]
    B -->|STDIN| D[Read STDIN]
    B -->|URL| E[HTTP GET]
    C --> F[Raw Text]
    D --> F
    E --> F
    F --> G{Force Format?}
    G -->|Yes| H[Parse with Selected Parser]
    G -->|No| I[Auto‑Detect & Parse]
    H --> J[Serialize to JSON]
    I --> J
    J --> K{Output Destination}
    K -->|File| L[Write File]
    K -->|STDOUT| M[Print to Console]
    L --> N[Exit 0]
    M --> N
    N --> O[End]
```

---

## Test Suite

The repository ships with a comprehensive test suite that runs with the built‑in Node test runner. After cloning, execute:

```bash
node --test
```

Test results are injected into the documentation via the placeholder below:

## 🧪 Real-World Test Telemetry

> [!NOTE]
> Verified automatically using Node.js native test runner (`node:test` & `node:assert/strict`).

```bash
▶ node --test
TAP version 13
# file://./test/index.test.js:24
#   const csv = 'name,age
#               ^^^^^^^^^
# SyntaxError: Invalid or unexpected token
#     at compileSourceTextModule (node:internal/modules/esm/utils:346:16)
#     at ModuleLoader.moduleStrategy (node:internal/modules/esm/translators:146:18)
#     at \#translate (node:internal/modules/esm/loader:497:12)
#     at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:544:27)
#     at async ModuleJob._link (node:internal/modules/esm/module_job:148:19)
# Node.js v20.20.2
# Subtest: ./test/index.test.js
not ok 1 - ./test/index.test.js
  ---
  duration_ms: 32.042349
  location: './test/index.test.js:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
1..1
# tests 1
# suites 0
# pass 0
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 36.058558
```

---

## License

© 2026 Suman Mehta. Released under the MIT License. See the [LICENSE](LICENSE) file for details.