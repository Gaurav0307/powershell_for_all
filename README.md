<div align="center">

<img src="./public/banner.svg" alt="PowerShell For All Banner" width="100%" />

<br /><br />

<p>
  <img src="https://img.shields.io/badge/PowerShell-5.1%20%26%207%2B-012456?style=for-the-badge&logo=powershell&logoColor=7dd3fc" alt="PowerShell 5.1 & 7+" />
  <img src="https://img.shields.io/badge/Node.js-%E2%89%A518.0-0ea5e9?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js >= 18" />
  <img src="https://img.shields.io/badge/Dependencies-0%20Packages-10b981?style=for-the-badge&logo=npm&logoColor=white" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/PWA-Offline%20Ready-7c3aed?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA Offline Ready" />
  <img src="https://img.shields.io/badge/Tests-4%2F4%20Passing-22c55e?style=for-the-badge&logo=checkmarx&logoColor=white" alt="Tests Passing" />
</p>

<p>
  <a href="#-highlights"><b>✨ Highlights</b></a> •
  <a href="#-learning-tracks"><b>🧭 Tracks</b></a> •
  <a href="#-command-catalog"><b>📚 Catalog</b></a> •
  <a href="#-quick-start"><b>🚀 Quick Start</b></a> •
  <a href="#%EF%B8%8F-architecture"><b>🏗️ Architecture</b></a> •
  <a href="#-rest-api"><b>🔌 API</b></a> •
  <a href="#-testing"><b>🧪 Testing</b></a>
</p>

<br />

<img src="./public/stats-bar.svg" alt="72 Essential Cmdlets, 234 Examples (119 Tryable), 80 Flashcards & 15 Quizzes, 19 Bash/CMD Translations" width="100%" />

</div>

<br />

> [!TIP]
> **No `npm install` required.** Built with pure built-in Node.js modules, native ES/CSS, and inline SVG graphics — start learning in seconds and install it directly as an **offline app** on Android, iOS, or Desktop.

---

## ✨ Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🧭 Structured Learning Tracks</h3>
      Progressive <b>Beginner</b>, <b>Intermediate</b>, and <b>Advanced</b> roadmaps with estimated times, goals, core mental models, and live mastery bars.
    </td>
    <td width="50%" valign="top">
      <h3>🛠️ Interactive Command Builder</h3>
      Toggle switches and fill parameters directly inside any command modal — watch the command assemble live with <b>Copy</b> &amp; <b>Try in Lab</b>.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>💻 Offline PowerShell 7 Lab</h3>
      Virtual filesystem supporting <code>$variables</code>, <code>$_</code> blocks, <code>-eq/-ne/-gt/-ge/-lt/-le/-like/-notlike/-match</code>, file ops, <code>Tab</code> autocomplete, history, <b>3 multi-step missions</b>, and <b>9 quick challenges</b>.
    </td>
    <td width="50%" valign="top">
      <h3>🩺 Live Error Coach</h3>
      Type Linux/CMD habits (<code>ls -la</code>, <code>rm -rf</code>, <code>grep</code>, <code>curl</code>) or operator mistakes (<code>=</code> vs <code>-eq</code>) and get friendly inline PowerShell coaching tips.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🔗 Pipeline Visualizer</h3>
      Every piped (<code>|</code>) example and recipe breaks down into color-coded stage chips showing what flows into each cmdlet and how it transforms.
    </td>
    <td width="50%" valign="top">
      <h3>🔁 Bash / CMD Translator</h3>
      <b>19 searchable translations</b> in <b>Guide &amp; Practice → Translator</b> — plus inline translation cards right inside command search results.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🗂️ Flashcards &amp; Level Quizzes</h3>
      <b>80 spaced-repetition flashcards</b> (flip with click, <code>Space</code>, or <code>Enter</code>) and <b>15 quiz questions</b> with instant explanations and persisted best scores.
    </td>
    <td width="50%" valign="top">
      <h3>🔎 Command Palette &amp; Sync</h3>
      Instant <code>Ctrl+K</code> / <code>Cmd+K</code> search across everything, deep links (<code>#commands/&lt;id&gt;</code>), daily streaks, XP badges, and <b>Export / Import JSON</b>.
    </td>
  </tr>
</table>

---

## 🧭 Learning Tracks

| Track | Cmdlets | Core Topics | Signature Mental Model |
| :--- | :---: | :--- | :--- |
| 🟢 **Beginner** | **`24`** | Help & Discovery · Navigation · Files & Folders · Text & Data · Basics | **The Verb-Noun Rule** — Learn ~12 approved verbs to predict almost any cmdlet. |
| 🔵 **Intermediate** | **`24`** | Object Pipeline · Path Helpers · CSV & JSON · Regex Search · Processes · Services | **Filter Left, Format Right** — Keep data as objects; format only at the very end. |
| 🟣 **Advanced** | **`24`** | Drives · Modules · Archives · Event Logs · CIM/WMI · Remoting & Jobs · `-Parallel` · REST APIs · Security | **Objects Survive the Network** — Pass local variables using `$using:var`. |

---

## 📚 Command Catalog

<details>
<summary><b>🟢 Beginner Track — 24 Commands</b> (click to expand)</summary>
<br />

`Get-Help` · `Get-Command` · `Get-Alias` · `Get-History` · `Get-Location` · `Set-Location` · `Get-ChildItem` · `New-Item` · `Copy-Item` · `Move-Item` · `Rename-Item` · `Remove-Item` · `Test-Path` · `Get-Content` · `Set-Content` · `Add-Content` · `Clear-Content` · `Out-File` · `Clear-Host` · `Write-Host` · `Write-Output` · `Get-Date` · `Get-Random` · `Start-Sleep`

</details>

<details>
<summary><b>🔵 Intermediate Track — 24 Commands</b> (click to expand)</summary>
<br />

`Get-Member` · `Select-Object` · `Where-Object` · `Sort-Object` · `ForEach-Object` · `Group-Object` · `Measure-Object` · `Compare-Object` · `Tee-Object` · `Get-Variable` · `Format-Table` · `Format-List` · `Join-Path` · `Split-Path` · `Resolve-Path` · `Select-String` · `Import-Csv` · `Export-Csv` · `ConvertTo-Json` · `ConvertFrom-Json` · `Get-Process` · `Stop-Process` · `Get-Service` · `Restart-Service`

</details>

<details>
<summary><b>🟣 Advanced Track — 24 Commands</b> (click to expand)</summary>
<br />

`Get-WinEvent` · `Get-CimInstance` · `Get-PSDrive` · `Invoke-Command` · `Enter-PSSession` · `Start-Job` · `ForEach-Object -Parallel` · `Invoke-RestMethod` · `Invoke-WebRequest` · `Test-NetConnection` · `Get-NetIPAddress` · `Get-ExecutionPolicy` · `Set-ExecutionPolicy` · `Get-Acl` · `Get-FileHash` · `Get-Module` · `Import-Module` · `Install-Module` · `Compress-Archive` · `Expand-Archive` · `Start-Transcript` · `Register-ScheduledTask` · `Measure-Command` · `Trace-Command`

</details>

---

## 💻 Taste of What You’ll Practice

```powershell
# 🟢 Beginner — Safe recursive discovery & dry-run cleanup
Get-ChildItem -Filter *.ps1 -Recurse
Remove-Item *.tmp -WhatIf

# 🔵 Intermediate — Object pipelines, variables & instant summaries
$procs = Get-Process | Where-Object { $_.CPU -gt 30 }
$procs | Sort-Object CPU -Descending | Select-Object -First 3
Get-Service | Group-Object Status -NoElement

# 🟣 Advanced — Integrity hashing, API health checks & port diagnostics
Get-FileHash notes.txt -Algorithm SHA256
Invoke-RestMethod -Uri "http://localhost:3000/api/health"
Test-NetConnection -ComputerName example.com -Port 443
```

---

## 🚀 Quick Start

```bash
# Start the server (requires Node.js >= 18)
npm start

# Watch mode for local development
npm run dev

# Custom port or interface
PORT=3001 HOST=127.0.0.1 npm start

# Run automated tests
npm test
```

Open **`http://localhost:3000`** — then click **Install** in the top bar (or *Add to Home Screen* on mobile) to run it standalone offline!

> [!NOTE]
> Every command modal supports **direct shareable deep links** like `http://localhost:3000/#commands/get-childitem`.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    classDef client fill:#0b3b8c,stroke:#38bdf8,stroke-width:2px,color:#f8fafc
    classDef sw fill:#3b1f73,stroke:#a78bfa,stroke-width:2px,color:#f8fafc
    classDef server fill:#065f46,stroke:#34d399,stroke-width:2px,color:#f8fafc
    classDef data fill:#78350f,stroke:#fbbf24,stroke-width:2px,color:#f8fafc

    U["📱 Browser / Installed PWA"]:::client
    SW["⚡ Service Worker<br/>(sw.js · Offline Cache)"]:::sw
    S["🟢 Node.js HTTP Server<br/>(server.js · Gzip + ETag)"]:::server
    H["🔐 SHA-1 Asset Hasher<br/>(Auto Cache-Busting)"]:::server
    D["📚 Data Layer<br/>(72 Cmdlets · 234 Examples)"]:::data
    LAB["💻 Offline Sandbox<br/>(terminal.js · Error Coach)"]:::client
    LS["💾 localStorage<br/>(Streaks · XP · Bookmarks)"]:::data

    U <--> SW
    SW <--> S
    S --- H
    S <--> D
    U <--> LAB
    U <--> LS
```

---

## 🔌 REST API

| Method | Endpoint | Purpose | Query Filters |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/health` | Status, version, active `assetVersion`, and command count | — |
| `GET` | `/api/summary` | Level & platform counts, categories, and `assetVersion` | — |
| `GET` | `/api/commands` | Full or filtered catalog (72 cmdlets · 234 examples) | `level`, `category`, `safety`, `platform`, `q` |
| `GET` | `/api/commands/:id` | Lookup by ID, cmdlet name, or alias (e.g. `/api/commands/gci`) | — |
| `GET` | `/api/concepts` | Roadmaps, cheat sheets, translator, recipes, missions & quizzes | — |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Context | Action |
| :--- | :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Global | Open the Spotlight Command Palette |
| `/` | Global | Jump straight to Commands search |
| `Esc` | Modals / Palette | Close the active dialog |
| `Tab` / `Shift + Tab` | Modals | Accessible focus trap inside open modals |
| `Tab` | Practice Lab | Autocomplete cmdlets, `$variables` & paths |
| `↑` / `↓` | Lab / Palette | Cycle command history or highlight results |
| `Space` / `Enter` | Flashcards | Flip the current flashcard |

---

## 📁 Project Structure

```text
powershell_for_all/
├── package.json                    # Zero-dependency scripts (start, dev, test)
├── server.js                       # HTTP server, REST API, gzip, ETag & SHA-1 hashing
├── data/
│   ├── commands.js                 # Merges cmdlets, extra examples & platform notes
│   ├── commands-beginner.js        # 18 core Beginner cmdlets
│   ├── commands-intermediate.js    # 18 core Intermediate cmdlets
│   ├── commands-advanced.js        # 18 core Advanced cmdlets
│   ├── commands-extra.js           # +18 additional cmdlets (6 per level)
│   ├── extra-examples-beg-int.js   # +72 progressive Beginner & Intermediate examples
│   ├── extra-examples-adv.js       # +36 progressive Advanced examples
│   └── concepts.js                 # Roadmaps, cheat sheets, translator, recipes & quizzes
├── public/
│   ├── banner.svg                  # Custom SVG hero banner
│   ├── stats-bar.svg               # Custom SVG metrics strip
│   ├── index.html                  # Mobile-first SPA shell with PWA metadata
│   ├── manifest.json               # Web App Manifest + app shortcuts
│   ├── sw.js                       # Offline-first Service Worker ({ cache: 'reload' })
│   ├── offline.html                # Graceful offline fallback page
│   ├── icons/                      # Vector SVG, 192px, 512px & maskable 512px icons
│   ├── css/styles.css              # Dark/light design system & desktop scroll UX
│   └── js/
│       ├── app.js                  # Builder, visualizer, palette, flashcards & progress
│       └── terminal.js             # Simulated PowerShell 7 sandbox & Error Coach
└── tests/
    └── app.test.js                 # Built-in node:test verification suite
```

---

## 🧪 Testing & Quality

```bash
npm test
```

Our built-in `node:test` suite validates:
- **Dataset integrity** across all 72 commands, 234 examples, 19 translations, 10 recipes, 3 missions, and 9 challenges (zero broken cross-references).
- **Platform filtering** (`64` cross-platform vs `8` Windows-only).
- **Live HTTP endpoints**, security headers, and automated SHA-1 cache-hash injection into `/` and `/sw.js`.
- **Simulated terminal engine** executing **all 119 `tryable: true` examples**, recipes, `$variables`, `-or`/`-and`/`-like`/`-match` operators, file operations, `Get-History`, and Error Coach tips.

---

<div align="center">

> [!IMPORTANT]
> **Cross-Platform Ready:** Filter between **Cross-Platform (PS 7+)** and **Windows Only** cmdlets — Windows-only entries include Linux & macOS alternatives (`systemctl`, `journalctl`, `ip addr`, `nc`, `crontab`).

<br />

### Made with 💙 pure Node.js, crisp SVGs & PowerShell pride (`PS>`)

<img src="https://img.shields.io/badge/License-MIT-0ea5e9?style=for-the-badge" alt="MIT License" />

</div>
