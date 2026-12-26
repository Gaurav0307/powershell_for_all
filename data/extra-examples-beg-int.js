'use strict';

module.exports = {
  // ==================== BEGINNER (18) ====================
  'get-help': [
    {
      title: 'Search conceptual about_* guides',
      command: 'Get-Help about_Pipelines',
      explanation: 'PowerShell includes built-in tutorials for core language concepts, operators, and pipelines.',
      output: 'TOPIC\n    about_Pipelines\n\nSHORT DESCRIPTION\n    Combining commands into pipelines in PowerShell',
      tryable: false
    },
    {
      title: 'Find every command mentioning a keyword',
      command: 'Get-Help *Hash*',
      explanation: 'When you do not know the exact cmdlet name, wildcard search checks synopses and titles.',
      output: 'Name            Category  Synopsis\n----            --------  --------\nGet-FileHash    Cmdlet    Computes the hash value for a file...',
      tryable: false
    }
  ],
  'get-command': [
    {
      title: 'List all commands with a specific verb',
      command: 'Get-Command -Verb Test',
      explanation: 'Quickly discover built-in diagnostic and check cmdlets like Test-Path and Test-NetConnection.',
      output: 'CommandType  Name                 Level         Category\n-----------  ----                 -----         --------\nCmdlet       Test-Path            beginner      Files & Folders\nCmdlet       Test-NetConnection   advanced      Networking',
      tryable: true
    },
    {
      title: 'Print compact syntax for a cmdlet',
      command: 'Get-Command -Syntax Get-ChildItem',
      explanation: 'Displays just the parameter sets without scrolling through full help text.',
      output: 'Get-ChildItem [[-Path] <string[]>] [[-Filter] <string>] [-Recurse] [-Depth <uint>] [-File] [-Directory]',
      tryable: false
    }
  ],
  'get-alias': [
    {
      title: 'Check the alias for Get-Process',
      command: 'Get-Alias -Definition Get-Process',
      explanation: 'Shows shortcut names (`ps`, `gps`) mapped to Get-Process.',
      output: 'CommandType  Name\n-----------  ----\nAlias        ps -> Get-Process\nAlias        gps -> Get-Process',
      tryable: true
    },
    {
      title: 'Decode an unfamiliar shortcut in a script',
      command: 'Get-Alias gcm',
      explanation: 'Translates short interactive aliases into their full readable cmdlet names.',
      output: 'CommandType  Name\n-----------  ----\nAlias        gcm -> Get-Command',
      tryable: true
    }
  ],
  'get-location': [
    {
      title: 'Inspect your current folder via alias',
      command: 'pwd',
      explanation: 'Familiar Linux-style shortcut that runs Get-Location under the hood.',
      output: 'Path\n----\nC:\\Users\\Learner',
      tryable: true
    },
    {
      title: 'Build a path relative to your current directory',
      command: 'Join-Path (Get-Location).Path "Logs\\app.log"',
      explanation: 'Safely combines the current directory string with a nested filename cross-platform.',
      output: 'C:\\Users\\Learner\\Logs\\app.log',
      tryable: false
    }
  ],
  'set-location': [
    {
      title: 'Jump directly to your home directory',
      command: 'Set-Location ~',
      explanation: 'The tilde `~` always resolves to your user home folder on Windows, Linux, and macOS.',
      output: 'PS C:\\Users\\Learner>',
      tryable: true
    },
    {
      title: 'Switch into environment variables drive',
      command: 'Set-Location Env:',
      explanation: 'PowerShell lets you browse environment variables, Registry (`HKCU:`), and certificates just like folders.',
      output: 'PS Env:\\>',
      tryable: false
    }
  ],
  'get-childitem': [
    {
      title: 'List only files (skip folders)',
      command: 'Get-ChildItem -File',
      explanation: 'Uses `-File` so you only see actual files in the current directory.',
      output: 'Mode   LastWriteTime        Length  Name\n-----  -------------------  ------  ---------\n-a---  12/26/2026 11:20 AM  125     notes.txt\n-a---  12/26/2026 11:20 AM  23      cache.tmp',
      tryable: true
    },
    {
      title: 'List only subdirectories',
      command: 'Get-ChildItem -Directory',
      explanation: 'Cleanly lists folders (`Documents`, `Logs`, `Projects`) without file clutter.',
      output: 'Mode   LastWriteTime        Length  Name\n-----  -------------------  ------  ---------\nd----  12/26/2026 11:20 AM          Documents\nd----  12/26/2026 11:20 AM          Logs\nd----  12/26/2026 11:20 AM          Projects',
      tryable: true
    }
  ],
  'new-item': [
    {
      title: 'Create nested folders in one step',
      command: 'New-Item -Path "App\\Src\\Utils" -ItemType Directory -Force',
      explanation: '`-Force` creates every missing parent folder along the path automatically (like `mkdir -p`).',
      output: '    Directory: C:\\Users\\Learner\\App\\Src\n\nMode   Name\n----   ----\nd----  Utils',
      tryable: false
    },
    {
      title: 'Create an empty script file',
      command: 'New-Item -Path "script.ps1" -ItemType File',
      explanation: 'Equivalent to Linux `touch` for creating a brand-new empty file.',
      output: 'Mode   LastWriteTime        Length  Name\n-----  -------------------  ------  ----------\n-a---  12/26/2026 11:30 AM  0       script.ps1',
      tryable: true
    }
  ],
  'copy-item': [
    {
      title: 'Dry-run copying a file before executing',
      command: 'Copy-Item notes.txt -Destination backup-notes.txt -WhatIf',
      explanation: 'Shows exactly what would be copied without touching disk files.',
      output: 'What if: Performing the operation "Copy File" on target "C:\\Users\\Learner\\notes.txt -> C:\\Users\\Learner\\backup-notes.txt".',
      tryable: true
    },
    {
      title: 'Copy only matching log files to an archive folder',
      command: 'Copy-Item Logs\\*.log -Destination Archive\\ -Force',
      explanation: 'Uses wildcards to back up logs cleanly and overwrite older copies with `-Force`.',
      output: '(Copied matching .log files silently.)',
      tryable: false
    }
  ],
  'move-item': [
    {
      title: 'Move a file into Logs folder safely (dry-run)',
      command: 'Move-Item cache.tmp -Destination Logs -WhatIf',
      explanation: 'Previews moving `cache.tmp` into the `Logs` folder without relocating it yet.',
      output: 'What if: Performing the operation "Move Item" on target "C:\\Users\\Learner\\cache.tmp -> C:\\Users\\Learner\\Logs".',
      tryable: true
    },
    {
      title: 'Archive a file and rename it at the same time',
      command: 'Move-Item notes.txt -Destination Documents\\notes-archive.txt',
      explanation: 'Moves `notes.txt` into `Documents` and gives it a new filename in one atomic step.',
      output: '(Moved notes.txt -> Documents\\notes-archive.txt)',
      tryable: true
    }
  ],
  'rename-item': [
    {
      title: 'Preview renaming a file safely',
      command: 'Rename-Item notes.txt -NewName learning.txt -WhatIf',
      explanation: 'Confirms the exact old and new filename before applying the change.',
      output: 'What if: Performing the operation "Rename Item" on target "notes.txt -> learning.txt".',
      tryable: true
    },
    {
      title: 'Add a date prefix to a backup file',
      command: 'Rename-Item notes.txt -NewName "2026-12-26-notes.txt"',
      explanation: 'Great for quick manual snapshotting before editing configuration files.',
      output: '(Renamed notes.txt -> 2026-12-26-notes.txt)',
      tryable: true
    }
  ],
  'remove-item': [
    {
      title: 'Delete a folder and all nested contents safely (dry-run)',
      command: 'Remove-Item Projects -Recurse -WhatIf',
      explanation: 'Always preview recursive deletions with `-WhatIf` first since PowerShell skips the Recycle Bin.',
      output: 'What if: Performing the operation "Remove File" on target "C:\\Users\\Learner\\Projects".',
      tryable: true
    },
    {
      title: 'Prompt Y/N before removing a file',
      command: 'Remove-Item notes.txt -Confirm',
      explanation: '`-Confirm` pauses and asks for explicit approval before deleting each matching item.',
      output: 'Confirm\nAre you sure you want to perform this action?\n[Y] Yes  [A] Yes to All  [N] No  [L] No to All  [S] Suspend',
      tryable: false
    }
  ],
  'test-path': [
    {
      title: 'Confirm a path is a file (not a folder)',
      command: 'Test-Path notes.txt -PathType Leaf',
      explanation: 'Returns `True` only when the target exists and is a file (`Leaf`).',
      output: 'True',
      tryable: true
    },
    {
      title: 'Create a folder only if it is missing',
      command: 'if (-not (Test-Path "Exports")) { New-Item -Path "Exports" -ItemType Directory }',
      explanation: 'Classic idempotent pattern so setup scripts can be re-run safely without errors.',
      output: '(Creates Exports only when absent.)',
      tryable: false
    }
  ],
  'get-content': [
    {
      title: 'Read a JSON config as one raw string',
      command: 'Get-Content Documents\\config.json -Raw',
      explanation: '`-Raw` skips line-splitting and reads the whole file intact for JSON or XML parsers.',
      output: '{\n  "app": "pwsh-lab",\n  "version": "2.0.0",\n  "env": "production"\n}',
      tryable: true
    },
    {
      title: 'Count how many lines are in a file',
      command: 'Get-Content notes.txt | Measure-Object -Line',
      explanation: 'PowerShell’s equivalent of Linux `wc -l`.',
      output: 'Count : 4\nLines : 4',
      tryable: true
    }
  ],
  'set-content': [
    {
      title: 'Save multiple lines at once from an array',
      command: 'Set-Content -Path checklist.txt -Value @("Line 1", "Line 2", "Line 3")',
      explanation: 'Each array element becomes its own line inside the file.',
      output: '(Updated checklist.txt)',
      tryable: false
    },
    {
      title: 'Write UTF-8 text without a trailing newline',
      command: 'Set-Content -Path version.txt -Value "2.0.0" -NoNewline -Encoding UTF8',
      explanation: 'Ideal for tiny flag/version files read by build tools or Docker scripts.',
      output: '(Updated version.txt)',
      tryable: true
    }
  ],
  'add-content': [
    {
      title: 'Append a quick reminder to notes.txt',
      command: 'Add-Content -Path notes.txt -Value "- Practice pipelines daily"',
      explanation: 'Adds the new line at the bottom while preserving every existing line.',
      output: '(Appended to notes.txt)',
      tryable: true
    },
    {
      title: 'Create a log file on the fly and write to it',
      command: 'Add-Content -Path session.log -Value "Session started"',
      explanation: 'If `session.log` does not exist yet, Add-Content creates it automatically.',
      output: '(Appended to session.log)',
      tryable: true
    }
  ],
  'clear-host': [
    {
      title: 'Use the short Windows alias',
      command: 'cls',
      explanation: 'Runs Clear-Host cleanly to wipe clutter before showing a demo or error output.',
      output: '(Terminal cleared)',
      tryable: true
    },
    {
      title: 'Clear screen and immediately print fresh status',
      command: 'Clear-Host; Get-Date',
      explanation: 'Separating commands with `;` clears the view first and prints a clean timestamp at the top.',
      output: 'Saturday, December 26, 2026 1:26:00 PM',
      tryable: false
    }
  ],
  'write-host': [
    {
      title: 'Print an inline label without a line break',
      command: 'Write-Host "Checking status... " -NoNewline',
      explanation: '`-NoNewline` keeps the cursor on the same line so a follow-up `"OK"` prints right beside it.',
      output: 'Checking status... ',
      tryable: true
    },
    {
      title: 'Highlight a warning in yellow',
      command: 'Write-Host "Low disk space warning" -ForegroundColor Yellow',
      explanation: 'Makes human-facing CLI script banners easy to scan.',
      output: 'Low disk space warning',
      tryable: true
    }
  ],
  'get-date': [
    {
      title: 'Format a sortable timestamp for logs',
      command: 'Get-Date -Format "yyyy-MM-dd HH:mm:ss"',
      explanation: 'Notice uppercase `MM` (months) vs lowercase `mm` (minutes).',
      output: '2026-12-26 13:26:12',
      tryable: true
    },
    {
      title: 'Calculate a date 7 days ago',
      command: '(Get-Date).AddDays(-7)',
      explanation: 'Because Get-Date returns a real .NET DateTime object, you can do date math with `.AddDays()`, `.AddHours()`, or `.AddMonths()`.',
      output: 'Saturday, December 19, 2026 1:26:12 PM',
      tryable: false
    }
  ],

  // ==================== INTERMEDIATE (18) ====================
  'get-member': [
    {
      title: 'Discover methods you can call on a string',
      command: '"hello world" | Get-Member -MemberType Method',
      explanation: 'Reveals useful .NET string methods like `.ToUpper()`, `.Replace()`, `.Split()`, and `.Trim()`.',
      output: '   TypeName: System.String\n\nName     MemberType  Definition\n----     ----------  ----------\nReplace  Method      string Replace(string oldValue, string newValue)\nSplit    Method      string[] Split(char separator)',
      tryable: true
    },
    {
      title: 'Inspect all properties on process objects',
      command: 'Get-Process | Get-Member',
      explanation: 'Even though `Get-Process` displays only 6 columns, `Get-Member` shows dozens of hidden fields like `StartTime`, `Path`, and `Threads`.',
      output: '   TypeName: System.Management.Automation.PSCustomObject\n\nName         MemberType  Definition\n----         ----------  ----------\nProcessName  Property    string ProcessName {get;}\nCPU          Property    number CPU {get;}',
      tryable: true
    }
  ],
  'select-object': [
    {
      title: 'Pick only Name and CPU columns',
      command: 'Get-Process | Select-Object ProcessName, CPU',
      explanation: 'Trims wide objects down to the exact fields you need before exporting or displaying.',
      output: 'ProcessName  CPU\n-----------  ------\ncode         142.85\nchrome       96.40\npwsh         41.15',
      tryable: true
    },
    {
      title: 'Grab the last 2 items in a sorted list',
      command: 'Get-Process | Sort-Object CPU -Descending | Select-Object -Last 2',
      explanation: '`-Last` inspects the tail end of any pipeline (useful for finding oldest files or lowest metrics).',
      output: 'NPM  PM     WS    CPU    Id    ProcessName\n---  -----  ----  -----  ----  -----------\n18   42.1   56.4  12.3   3920  node\n11   12.2   18.4  2.15   6180  conhost',
      tryable: true
    }
  ],
  'where-object': [
    {
      title: 'Filter with OR logic in a script block',
      command: 'Get-Process | Where-Object { $_.CPU -gt 100 -or $_.ProcessName -eq "node" }',
      explanation: 'Combines two independent conditions inside `{ ... }` using `-or`.',
      output: 'NPM  PM     WS      CPU     Id     ProcessName\n---  -----  ------  ------  -----  -----------\n62   412.4  485.12  142.85  11240  code\n18   42.1   56.4    12.3    3920   node',
      tryable: true
    },
    {
      title: 'Match wildcard patterns with -like',
      command: 'Get-ChildItem | Where-Object Name -like "*.txt"',
      explanation: 'Supports `*` and `?` wildcards cleanly without needing regular expressions.',
      output: 'Mode   LastWriteTime        Length  Name\n-----  -------------------  ------  ---------\n-a---  12/26/2026 11:20 AM  125     notes.txt',
      tryable: true
    }
  ],
  'sort-object': [
    {
      title: 'Sort services alphabetically by Name',
      command: 'Get-Service | Sort-Object Name',
      explanation: 'Orders objects ascending (A → Z) cleanly.',
      output: 'Status   Name        DisplayName\n------   ----        -----------\nRunning  AudioSrv    Windows Audio\nStopped  BITS        Background Intelligent Transfer\nRunning  Dhcp        DHCP Client',
      tryable: true
    },
    {
      title: 'Sort by Status first, then Name',
      command: 'Get-Service | Sort-Object Status, Name',
      explanation: 'Pass multiple property names separated by commas for clean tie-breaking.',
      output: 'Status   Name        DisplayName\n------   ----        -----------\nRunning  AudioSrv    Windows Audio\nRunning  Dhcp        DHCP Client\nStopped  BITS        Background Intelligent Transfer',
      tryable: true
    }
  ],
  'foreach-object': [
    {
      title: 'Extract a single property cleanly with script block',
      command: 'Get-Process | ForEach-Object { $_.ProcessName }',
      explanation: 'Runs `{ ... }` once per object; `$_` always represents the current item in the pipe.',
      output: 'code\nchrome\npwsh\nnode\nexplorer\nconhost',
      tryable: true
    },
    {
      title: 'Use -Begin and -End for summary headers/footers',
      command: '1..3 | ForEach-Object -Begin { "Starting..." } -Process { "Step $_" } -End { "Done!" }',
      explanation: '`-Begin` executes once before streaming starts, and `-End` executes once after the final item.',
      output: 'Starting...\nStep 1\nStep 2\nStep 3\nDone!',
      tryable: false
    }
  ],
  'group-object': [
    {
      title: 'Group files by extension',
      command: 'Get-ChildItem -Recurse -File | Group-Object Extension -NoElement',
      explanation: 'Quickly reveals what kinds of files dominate a project folder.',
      output: 'Count  Name\n-----  ----\n    2  .ps1\n    1  .csv\n    1  .json\n    1  .log\n    1  .txt',
      tryable: true
    },
    {
      title: 'Group and rank most common items first',
      command: 'Get-Service | Group-Object Status -NoElement | Sort-Object Count -Descending',
      explanation: 'Chaining `Sort-Object Count -Descending` highlights the biggest bucket immediately.',
      output: 'Count  Name\n-----  ----\n    5  Running\n    3  Stopped',
      tryable: true
    }
  ],
  'measure-object': [
    {
      title: 'Count total lines in a text file',
      command: 'Get-Content Logs\\app.log | Measure-Object -Line',
      explanation: 'Gives instant line count without loading editors.',
      output: 'Count : 4\nLines : 4',
      tryable: true
    },
    {
      title: 'Average CPU time across all processes',
      command: 'Get-Process | Measure-Object CPU -Average -Sum',
      explanation: 'Aggregates numeric metrics directly from pipeline objects.',
      output: 'Count    : 6\nSum      : 323.7\nAverage  : 53.95\nProperty : CPU',
      tryable: true
    }
  ],
  'format-table': [
    {
      title: 'Show compact service table',
      command: 'Get-Service | Format-Table Status, Name -AutoSize',
      explanation: 'Tightens column padding to fit cleanly on small laptop and mobile screens.',
      output: 'Status   Name\n-------  ----------\nRunning  AudioSrv\nStopped  BITS\nRunning  Dhcp',
      tryable: true
    },
    {
      title: 'Wrap long messages instead of truncating with ...',
      command: 'Get-Service | Format-Table Name, DisplayName -Wrap',
      explanation: 'Prevents PowerShell from hiding the end of long display names or paths.',
      output: 'Name      DisplayName\n----      -----------\nBITS      Background Intelligent Transfer',
      tryable: true
    }
  ],
  'format-list': [
    {
      title: 'Inspect network test result as readable key-value pairs',
      command: 'Test-NetConnection example.com -Port 443 | Format-List',
      explanation: 'Vertical layout avoids cramped horizontal scrolling when properties are wide.',
      output: 'ComputerName     : example.com\nRemoteAddress    : 93.184.216.34\nRemotePort       : 443\nTcpTestSucceeded : true',
      tryable: true
    },
    {
      title: 'Show selected fields cleanly vertically',
      command: 'Get-Process | Select-Object -First 2 | Format-List ProcessName, Id, CPU',
      explanation: 'Combine `Select-Object` + `Format-List` for concise vertical summaries.',
      output: 'ProcessName : code\nId          : 11240\nCPU         : 142.85\n\nProcessName : chrome\nId          : 8432\nCPU         : 96.4',
      tryable: true
    }
  ],
  'select-string': [
    {
      title: 'Search for a single keyword inside a log',
      command: 'Select-String -Path Logs\\app.log -Pattern "ERROR"',
      explanation: 'Prints the file path, exact line number, and full matching line.',
      output: 'Logs\\app.log:3:[ERROR] Connection timeout to replica-02',
      tryable: true
    },
    {
      title: 'Show surrounding context lines around a match',
      command: 'Select-String -Path Logs\\app.log -Pattern "ERROR" -Context 1,1',
      explanation: 'Prints 1 line before and 1 line after each hit so you can see what caused the error.',
      output: '  Logs\\app.log:2:[WARN] Cache miss for /api/summary\n> Logs\\app.log:3:[ERROR] Connection timeout to replica-02\n  Logs\\app.log:4:[INFO] Health check passed',
      tryable: false
    }
  ],
  'import-csv': [
    {
      title: 'Filter imported CSV rows cleanly',
      command: 'Import-Csv Documents\\users.csv | Where-Object Status -eq Active',
      explanation: 'Because CSV rows become real objects, you can filter them by column name immediately.',
      output: 'Name   Role       Status\n-----  ---------  ------\nAarav  Admin      Active\nMaya   Developer  Active',
      tryable: true
    },
    {
      title: 'Count users grouped by Role',
      command: 'Import-Csv Documents\\users.csv | Group-Object Role -NoElement',
      explanation: 'Instantly summarizes spreadsheet data right from the terminal.',
      output: 'Count  Name\n-----  ----\n    1  Admin\n    1  Developer\n    1  Analyst',
      tryable: true
    }
  ],
  'export-csv': [
    {
      title: 'Save a running-services inventory report',
      command: 'Get-Service | Where-Object Status -eq Running | Export-Csv running.csv -NoTypeInformation',
      explanation: 'Generates a spreadsheet-ready CSV of active services.',
      output: '(Exported 5 row(s) to running.csv)',
      tryable: true
    },
    {
      title: 'Append new metrics to an existing CSV',
      command: 'Get-Process | Select-Object ProcessName, CPU | Export-Csv metrics.csv -Append -NoTypeInformation',
      explanation: '`-Append` preserves historical rows for ongoing monitoring reports.',
      output: '(Appended rows to metrics.csv)',
      tryable: false
    }
  ],
  'convertto-json': [
    {
      title: 'Convert running services directly to JSON',
      command: 'Get-Service | Select-Object -First 2 | ConvertTo-Json',
      explanation: 'Turns any cmdlet output into valid JSON for Node.js, Python, or REST APIs.',
      output: '[\n  {\n    "Status": "Running",\n    "Name": "AudioSrv",\n    "DisplayName": "Windows Audio"\n  },\n  ...\n]',
      tryable: true
    },
    {
      title: 'Serialize deeply nested objects safely',
      command: '@{ app = "api"; db = @{ host = "localhost"; port = 5432 } } | ConvertTo-Json -Depth 5',
      explanation: 'Always specify `-Depth` above 2 so nested objects are not silently flattened.',
      output: '{\n  "app": "api",\n  "db": {\n    "host": "localhost",\n    "port": 5432\n  }\n}',
      tryable: false
    }
  ],
  'convertfrom-json': [
    {
      title: 'Read a single property from a JSON file',
      command: 'Get-Content Documents\\config.json -Raw | ConvertFrom-Json | Select-Object -ExpandProperty version',
      explanation: 'Unwraps the JSON config straight to its version string.',
      output: '2.0.0',
      tryable: true
    },
    {
      title: 'Parse JSON into a mutable hashtable (PS 7+)',
      command: '\'{"a":1,"b":2}\' | ConvertFrom-Json -AsHashtable',
      explanation: 'Ideal when JSON keys are dynamic or case-sensitive.',
      output: 'Name  Value\n----  -----\na     1\nb     2',
      tryable: false
    }
  ],
  'get-process': [
    {
      title: 'Look up a single process by name',
      command: 'Get-Process node',
      explanation: 'Matches process name without `.exe` suffix.',
      output: 'NPM  PM    WS    CPU   Id    ProcessName\n---  ----  ----  ----  ----  -----------\n18   42.1  56.4  12.3  3920  node',
      tryable: true
    },
    {
      title: 'Find processes using over 50 CPU seconds',
      command: 'Get-Process | Where-Object { $_.CPU -gt 50 }',
      explanation: 'Filters live processes directly by numeric CPU metric.',
      output: 'NPM  PM     WS      CPU     Id     ProcessName\n---  -----  ------  ------  -----  -----------\n62   412.4  485.12  142.85  11240  code\n48   284.1  312.6   96.4    8432   chrome',
      tryable: true
    }
  ],
  'stop-process': [
    {
      title: 'Safely target one exact PID',
      command: 'Stop-Process -Id 6180 -WhatIf',
      explanation: 'Targeting by `-Id` avoids accidentally closing multiple apps that share a name.',
      output: 'What if: Performing the operation "Stop-Process" on target "conhost (6180)".',
      tryable: false
    },
    {
      title: 'Stop a hung process using pipeline input',
      command: 'Get-Process -Name notepad | Stop-Process -Confirm',
      explanation: 'Confirms every matching process before terminating it.',
      output: '(Prompts Y/N before terminating notepad.)',
      tryable: false
    }
  ],
  'get-service': [
    {
      title: 'Find services matching a wildcard name',
      command: 'Get-Service *dns*',
      explanation: 'Wildcards let you look up services even when you only remember part of the name.',
      output: 'Status   Name      DisplayName\n------   ----      -----------\nRunning  Dnscache  DNS Client',
      tryable: true
    },
    {
      title: 'Show only stopped services',
      command: 'Get-Service | Where-Object Status -eq Stopped',
      explanation: 'Quickly spot services that failed to start or were manually disabled.',
      output: 'Status   Name        DisplayName\n------   ----        -----------\nStopped  BITS        Background Intelligent Transfer\nStopped  wuauserv    Windows Update\nStopped  XboxGipSvc  Xbox Accessory Management',
      tryable: true
    }
  ],
  'restart-service': [
    {
      title: 'Restart multiple services in one command',
      command: 'Restart-Service -Name Spooler, BITS -WhatIf',
      explanation: '`-Name` accepts a comma-separated list of service short names.',
      output: 'What if: Performing the operation "Restart-Service" on target "Print Spooler (Spooler)".\nWhat if: Performing the operation "Restart-Service" on target "BITS".',
      tryable: false
    },
    {
      title: 'Restart and verify dependents with -Force',
      command: 'Get-Service -Name WinRM -DependentServices',
      explanation: 'Always check which services rely on a target before restarting it with `-Force`.',
      output: '(Lists any dependent services that would also bounce.)',
      tryable: false
    }
  ]
};
