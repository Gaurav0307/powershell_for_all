'use strict';

module.exports = {
  roadmaps: [
    {
      level: 'beginner',
      title: 'Beginner Track',
      subtitle: 'Navigation, Discovery & File Essentials',
      duration: '~2 Hours',
      color: 'emerald',
      summary: 'Build rock-solid muscle memory. Learn PowerShell’s predictable Verb-Noun naming, ask the shell for help itself, navigate folders, and safely create, read, copy, and remove files.',
      goals: [
        'Discover any command or alias using Get-Help, Get-Command, and Get-Alias',
        'Navigate directories confidently with Get-Location, Set-Location, and Test-Path',
        'Manage files and folders safely using -WhatIf before destructive actions',
        'Read, overwrite, and append text files cleanly with proper encoding'
      ],
      coreConcept: {
        title: 'The Verb-Noun Rule',
        body: 'Every official PowerShell cmdlet follows a strict singular Verb-Noun pattern: Get-Service, New-Item, Remove-Item, Test-Path. Learn ~12 common verbs (Get, Set, New, Remove, Start, Stop, Test, Copy, Move, Find, Export, Import) and you can guess almost any command before looking it up.'
      }
    },
    {
      level: 'intermediate',
      title: 'Intermediate Track',
      subtitle: 'The Object Pipeline & Data Wrangling',
      duration: '~3 Hours',
      color: 'sky',
      summary: 'Unlock what makes PowerShell fundamentally different from traditional text shells. Pipe real .NET objects between commands, filter and summarize datasets, parse CSV/JSON, and manage processes and services.',
      goals: [
        'Inspect hidden properties and methods of any object with Get-Member',
        'Build fluent pipelines with Where-Object, Select-Object, Sort-Object, and Group-Object',
        'Search logs and convert real data using Select-String, CSV, and JSON cmdlets',
        'Monitor and control running processes and Windows services responsibly'
      ],
      coreConcept: {
        title: 'Filter Left, Format Right',
        body: 'Always filter data as early as possible (using -Filter or Where-Object) so fewer objects move down the pipe. Only use Format-Table or Format-List as the very final step—formatting converts structured data into display instructions that break Export-Csv and sorting.'
      }
    },
    {
      level: 'advanced',
      title: 'Advanced Track',
      subtitle: 'Remoting, APIs, Security & Automation',
      duration: '~4 Hours',
      color: 'violet',
      summary: 'Step into real-world engineering and ops. Manage fleets of remote machines, run parallel threads in PowerShell 7+, consume REST APIs, audit logs and permissions, schedule jobs, and profile performance.',
      goals: [
        'Query deep system diagnostics with Get-WinEvent and Get-CimInstance',
        'Scale commands across servers and threads using Invoke-Command, Jobs, and -Parallel',
        'Talk to REST APIs and verify TCP ports, IPs, and SHA256 file integrity',
        'Automate safely with ExecutionPolicy, transcripts, scheduled tasks, and benchmarking'
      ],
      coreConcept: {
        title: 'Objects Survive the Network',
        body: 'With Invoke-Command and Invoke-RestMethod, PowerShell automatically handles serialization across servers and JSON APIs. Remember to pass local variables into remote or -Parallel script blocks using the $using:variableName scope prefix.'
      }
    }
  ],
  cheatSheet: {
    verbs: [
      { verb: 'Get', purpose: 'Reads or retrieves data without changing anything', example: 'Get-ChildItem' },
      { verb: 'Set', purpose: 'Modifies an existing setting or replaces content', example: 'Set-ExecutionPolicy' },
      { verb: 'New', purpose: 'Creates a brand-new item, folder, or resource', example: 'New-Item' },
      { verb: 'Remove', purpose: 'Deletes an item (check with -WhatIf first!)', example: 'Remove-Item' },
      { verb: 'Test', purpose: 'Checks a condition and returns True / False', example: 'Test-Path' },
      { verb: 'Start / Stop', purpose: 'Begins or halts a service, process, or job', example: 'Start-Job' },
      { verb: 'Import / Export', purpose: 'Reads from or writes structured files like CSV', example: 'Export-Csv' },
      { verb: 'ConvertTo / From', purpose: 'Transforms data format in memory (JSON, XML)', example: 'ConvertFrom-Json' },
      { verb: 'Invoke', purpose: 'Runs a command, remote script, or web request', example: 'Invoke-RestMethod' },
      { verb: 'Measure', purpose: 'Counts statistics or benchmarks execution time', example: 'Measure-Command' }
    ],
    operators: [
      { op: '-eq / -ne', meaning: 'Equal / Not equal (case-insensitive by default)', example: '$_.Status -eq "Running"' },
      { op: '-ceq / -cne', meaning: 'Case-sensitive equal / not equal', example: '"A" -ceq "a"  # False' },
      { op: '-gt / -ge', meaning: 'Greater than / Greater than or equal', example: '$_.CPU -gt 50' },
      { op: '-lt / -le', meaning: 'Less than / Less than or equal', example: '$_.Length -le 1KB' },
      { op: '-like / -notlike', meaning: 'Wildcard matching (* and ?)', example: '$_.Name -like "*.ps1"' },
      { op: '-match / -replace', meaning: 'Regular expression match or replace', example: '$line -match "ERR\\d+"' },
      { op: '-contains / -in', meaning: 'Checks collection membership', example: '$status -in "OK","WARN"' },
      { op: '-and / -or / -not', meaning: 'Combines or negates boolean expressions', example: '$a -gt 0 -and -not $err' }
    ],
    variables: [
      { name: '$_  /  $PSItem', desc: 'Current object flowing through Where-Object or ForEach-Object' },
      { name: '$PSVersionTable', desc: 'Exact PowerShell version, edition (Core/Desktop), and OS info' },
      { name: '$PSScriptRoot', desc: 'Directory path of the currently executing .ps1 script file' },
      { name: '$Error', desc: 'Array storing recent errors ($Error[0] is the most recent)' },
      { name: '$?', desc: 'Boolean indicating whether the last command succeeded' },
      { name: '$HOME', desc: 'Current user’s home directory path cross-platform' },
      { name: '$null', desc: 'Represents empty / nothing value (put on left: $null -eq $x)' },
      { name: '$env:PATH', desc: 'Reads or updates environment variables via the Env: drive' }
    ],
    shortcuts: [
      { keys: 'Tab / Shift+Tab', action: 'Autocomplete cmdlets, parameters, and file paths' },
      { keys: 'Up / Down', action: 'Cycle through previous commands in history' },
      { keys: 'Ctrl + R', action: 'Reverse interactive search across command history' },
      { keys: 'Ctrl + L', action: 'Clear the console screen cleanly' },
      { keys: 'Ctrl + C', action: 'Cancel the currently running command immediately' },
      { keys: 'Right Arrow', action: 'Accept inline PSReadLine predictive suggestion (PS 7+)' }
    ]
  },
  challenges: [
    {
      id: 'beg-1',
      level: 'beginner',
      title: 'Inspect Your Current Folder',
      task: 'List the files and folders in your current directory.',
      hint: 'Use Get-ChildItem (or its alias ls / dir).',
      sampleCommand: 'Get-ChildItem',
      matchPattern: '^(get-childitem|gci|ls|dir)(\\s|$)'
    },
    {
      id: 'beg-2',
      level: 'beginner',
      title: 'Find All Service Commands',
      task: 'Discover all PowerShell commands whose noun is Service.',
      hint: 'Use Get-Command with the -Noun parameter.',
      sampleCommand: 'Get-Command -Noun Service',
      matchPattern: '^(get-command|gcm).*(-noun\\s+service|\\*service\\*)'
    },
    {
      id: 'beg-3',
      level: 'beginner',
      title: 'Read Your Study Notes',
      task: 'Display the contents of notes.txt.',
      hint: 'Use Get-Content (or cat) followed by notes.txt.',
      sampleCommand: 'Get-Content notes.txt',
      matchPattern: '^(get-content|gc|cat|type)\\s+.*notes\\.txt'
    },
    {
      id: 'int-1',
      level: 'intermediate',
      title: 'Filter Running Services',
      task: 'Show only services whose Status equals Running.',
      hint: 'Pipe Get-Service into Where-Object.',
      sampleCommand: 'Get-Service | Where-Object Status -eq Running',
      matchPattern: 'get-service.*\\|.*where-object.*running'
    },
    {
      id: 'int-2',
      level: 'intermediate',
      title: 'Spot Top 3 CPU Processes',
      task: 'Sort running processes by CPU descending and select the top 3.',
      hint: 'Combine Get-Process | Sort-Object CPU -Descending | Select-Object -First 3.',
      sampleCommand: 'Get-Process | Sort-Object CPU -Descending | Select-Object -First 3',
      matchPattern: 'get-process.*\\|.*sort-object.*cpu.*-desc.*\\|.*select-object.*-first\\s+3'
    },
    {
      id: 'int-3',
      level: 'intermediate',
      title: 'Hunt for Errors in App Log',
      task: 'Search Logs\\app.log for the word ERROR.',
      hint: 'Use Select-String with -Path and -Pattern.',
      sampleCommand: 'Select-String -Path Logs\\app.log -Pattern "ERROR"',
      matchPattern: '^(select-string|sls).*app\\.log.*error'
    },
    {
      id: 'adv-1',
      level: 'advanced',
      title: 'Verify File Integrity (SHA256)',
      task: 'Compute the SHA256 hash of notes.txt.',
      hint: 'Run Get-FileHash on notes.txt.',
      sampleCommand: 'Get-FileHash notes.txt -Algorithm SHA256',
      matchPattern: '^get-filehash\\s+.*notes\\.txt'
    },
    {
      id: 'adv-2',
      level: 'advanced',
      title: 'Audit Script Execution Policy',
      task: 'List the execution policy across every scope.',
      hint: 'Run Get-ExecutionPolicy with the -List switch.',
      sampleCommand: 'Get-ExecutionPolicy -List',
      matchPattern: '^get-executionpolicy.*-list'
    },
    {
      id: 'adv-3',
      level: 'advanced',
      title: 'Test Port 443 Connectivity',
      task: 'Check TCP port 443 on example.com.',
      hint: 'Use Test-NetConnection with -ComputerName and -Port 443.',
      sampleCommand: 'Test-NetConnection -ComputerName example.com -Port 443',
      matchPattern: '^test-netconnection.*443'
    }
  ],
  translator: [
    { from: 'ls -la', shell: 'Bash', ps: 'Get-ChildItem -Force', cmdId: 'get-childitem', note: 'Aliases like `ls` do not accept Linux flags; use `-Force` to include hidden items.' },
    { from: 'dir /s *.log', shell: 'CMD', ps: 'Get-ChildItem -Filter *.log -Recurse', cmdId: 'get-childitem', note: '`-Filter` runs at the filesystem level for much faster recursive search.' },
    { from: 'pwd', shell: 'Bash', ps: 'Get-Location', cmdId: 'get-location', note: 'Returns a PathInfo object; use `(Get-Location).Path` for the plain string.' },
    { from: 'cd /path', shell: 'Bash / CMD', ps: 'Set-Location /path', cmdId: 'set-location', note: 'Supports `cd ..`, `cd ~`, and in PS 7+ `cd -` to jump back.' },
    { from: 'mkdir -p a/b/c', shell: 'Bash', ps: 'New-Item -Path a/b/c -ItemType Directory -Force', cmdId: 'new-item', note: '`-Force` creates missing parent directories automatically.' },
    { from: 'touch notes.txt', shell: 'Bash', ps: 'New-Item -Path notes.txt -ItemType File', cmdId: 'new-item', note: 'Creates an empty file; add `-Value "..."` to seed initial content.' },
    { from: 'cp -r src dst', shell: 'Bash', ps: 'Copy-Item src -Destination dst -Recurse', cmdId: 'copy-item', note: 'Add `-WhatIf` first to preview copied items safely.' },
    { from: 'mv old new', shell: 'Bash / CMD', ps: 'Move-Item old -Destination new', cmdId: 'move-item', note: 'Use `Rename-Item` when changing only the name in place.' },
    { from: 'rm -rf folder', shell: 'Bash', ps: 'Remove-Item folder -Recurse -Force', cmdId: 'remove-item', note: 'Deletes permanently (no Recycle Bin). Always check with `-WhatIf` first.' },
    { from: 'cat file.txt', shell: 'Bash / CMD type', ps: 'Get-Content file.txt', cmdId: 'get-content', note: 'Add `-Raw` to read as a single string (ideal for JSON).' },
    { from: 'tail -f app.log', shell: 'Bash', ps: 'Get-Content app.log -Tail 20 -Wait', cmdId: 'get-content', note: 'Streams new log lines live as they are appended.' },
    { from: 'grep -i "ERROR" app.log', shell: 'Bash / CMD findstr', ps: 'Select-String -Path app.log -Pattern "ERROR"', cmdId: 'select-string', note: 'Case-insensitive by default; add `-CaseSensitive` when needed.' },
    { from: 'wc -l file.txt', shell: 'Bash', ps: 'Get-Content file.txt | Measure-Object -Line', cmdId: 'measure-object', note: 'Also supports `-Word` and `-Character` counts.' },
    { from: 'ps aux', shell: 'Bash / CMD tasklist', ps: 'Get-Process | Sort-Object CPU -Descending', cmdId: 'get-process', note: 'Returns rich objects you can sort, filter, and inspect with `Get-Member`.' },
    { from: 'kill -9 1234', shell: 'Bash / CMD taskkill', ps: 'Stop-Process -Id 1234 -Force', cmdId: 'stop-process', note: 'Prefer targeting `-Id` over `-Name` to avoid stopping unintended apps.' },
    { from: 'ipconfig / ifconfig', shell: 'CMD / Bash', ps: 'Get-NetIPAddress -AddressFamily IPv4', cmdId: 'get-netipaddress', note: 'Windows only; on Linux use `ip addr`, on macOS use `ifconfig`.' },
    { from: 'curl https://api.site/x', shell: 'Bash', ps: 'Invoke-RestMethod https://api.site/x', cmdId: 'invoke-restmethod', note: 'Auto-parses JSON responses into navigable PowerShell objects.' },
    { from: 'sha256sum file.zip', shell: 'Bash / CMD certutil', ps: 'Get-FileHash file.zip -Algorithm SHA256', cmdId: 'get-filehash', note: 'Works cross-platform on Windows, Linux, and macOS.' },
    { from: 'which python', shell: 'Bash / CMD where', ps: '(Get-Command python).Source', cmdId: 'get-command', note: 'Shows exact executable path, alias target, or module origin.' }
  ],
  recipes: [
    {
      id: 'rec-top-cpu',
      title: 'Spot Top 3 CPU-Hungry Processes',
      level: 'intermediate',
      platform: 'cross-platform',
      category: 'System Diagnostics',
      command: 'Get-Process | Sort-Object CPU -Descending | Select-Object -First 3',
      explanation: 'Ranks every running process by cumulative CPU seconds and surfaces the top three offenders instantly.',
      cmdIds: ['get-process', 'sort-object', 'select-object'],
      tryable: true
    },
    {
      id: 'rec-running-svcs',
      title: 'List Only Running Windows Services',
      level: 'intermediate',
      platform: 'windows',
      category: 'System Diagnostics',
      command: 'Get-Service | Where-Object Status -eq Running',
      explanation: 'Filters out stopped and disabled services using simplified `Where-Object` syntax.',
      cmdIds: ['get-service', 'where-object'],
      tryable: true
    },
    {
      id: 'rec-svc-summary',
      title: 'Count Services by Status',
      level: 'intermediate',
      platform: 'windows',
      category: 'Reporting',
      command: 'Get-Service | Group-Object Status -NoElement',
      explanation: 'Gives an instant executive summary of Running vs. Stopped services without storing extra object lists.',
      cmdIds: ['get-service', 'group-object'],
      tryable: true
    },
    {
      id: 'rec-log-errors',
      title: 'Find Errors & Warnings in App Log',
      level: 'intermediate',
      platform: 'cross-platform',
      category: 'Log Analysis',
      command: 'Select-String -Path Logs\\app.log -Pattern "ERROR|WARN"',
      explanation: 'Scans logs with regex alternation and returns exact file paths, line numbers, and matching lines.',
      cmdIds: ['select-string'],
      tryable: true
    },
    {
      id: 'rec-json-parse',
      title: 'Parse a JSON Config into Objects',
      level: 'intermediate',
      platform: 'cross-platform',
      category: 'Data Wrangling',
      command: 'Get-Content Documents\\config.json -Raw | ConvertFrom-Json',
      explanation: 'Uses `-Raw` to read the whole document as one string before converting into navigable object properties.',
      cmdIds: ['get-content', 'convertfrom-json'],
      tryable: true
    },
    {
      id: 'rec-dir-count',
      title: 'Count All Files & Folders Here',
      level: 'beginner',
      platform: 'cross-platform',
      category: 'Files & Folders',
      command: 'Get-ChildItem | Measure-Object',
      explanation: 'Quickly totals items in the current directory without manually counting rows.',
      cmdIds: ['get-childitem', 'measure-object'],
      tryable: true
    },
    {
      id: 'rec-file-hash',
      title: 'Verify File Integrity (SHA256)',
      level: 'advanced',
      platform: 'cross-platform',
      category: 'Security',
      command: 'Get-FileHash notes.txt -Algorithm SHA256',
      explanation: 'Generates a cryptographic checksum to detect file tampering or spot exact duplicates.',
      cmdIds: ['get-filehash'],
      tryable: true
    },
    {
      id: 'rec-safe-cleanup',
      title: 'Dry-Run Temp File Cleanup',
      level: 'beginner',
      platform: 'cross-platform',
      category: 'Files & Folders',
      command: 'Remove-Item *.tmp -WhatIf',
      explanation: 'Always preview wildcard deletions with `-WhatIf` first since `Remove-Item` skips the Recycle Bin.',
      cmdIds: ['remove-item'],
      tryable: true
    },
    {
      id: 'rec-bulk-rename',
      title: 'Preview Bulk .txt → .md Rename',
      level: 'intermediate',
      platform: 'cross-platform',
      category: 'Files & Folders',
      command: 'Get-ChildItem *.txt | Rename-Item -NewName { $_.Name -replace "\\.txt$", ".md" } -WhatIf',
      explanation: 'Safely tests renaming every `.txt` file to `.md` using regex replacement in a script block.',
      cmdIds: ['get-childitem', 'rename-item'],
      tryable: false
    },
    {
      id: 'rec-port-check',
      title: 'Check Remote HTTPS Port 443',
      level: 'advanced',
      platform: 'windows',
      category: 'Networking',
      command: 'Test-NetConnection -ComputerName example.com -Port 443',
      explanation: 'Verifies DNS resolution and TCP handshake reachability when ICMP ping is blocked by firewalls.',
      cmdIds: ['test-netconnection'],
      tryable: true
    }
  ],
  missions: [
    {
      id: 'mis-setup',
      level: 'beginner',
      title: 'Workspace Setup Flow',
      description: 'Create a project folder, add a readme inside it, and verify it exists.',
      steps: [
        { label: 'Create a folder named "Sandbox"', sampleCommand: 'New-Item -Path Sandbox -ItemType Directory', matchPattern: '^(new-item|ni|md).*sandbox' },
        { label: 'Create "readme.txt" inside Sandbox', sampleCommand: 'New-Item -Path Sandbox\\readme.txt -ItemType File -Value "Hello Lab"', matchPattern: '^(new-item|ni).*sandbox[\\\\/]readme\\.txt' },
        { label: 'Confirm it exists with Test-Path', sampleCommand: 'Test-Path Sandbox\\readme.txt', matchPattern: '^test-path.*sandbox[\\\\/]readme\\.txt' }
      ]
    },
    {
      id: 'mis-pipeline',
      level: 'intermediate',
      title: 'Variable & Pipeline Report',
      description: 'Capture processes in a variable, inspect the top 2 by CPU, and count services by status.',
      steps: [
        { label: 'Save processes into $procs', sampleCommand: '$procs = Get-Process', matchPattern: '^\\$procs\\s*=\\s*(get-process|gps|ps)' },
        { label: 'Show top 2 CPU processes from $procs', sampleCommand: '$procs | Sort-Object CPU -Descending | Select-Object -First 2', matchPattern: '^\\$procs\\s*\\|.*sort-object.*cpu.*\\|.*select-object.*-first\\s+2' },
        { label: 'Group services by Status', sampleCommand: 'Get-Service | Group-Object Status -NoElement', matchPattern: '^(get-service|gsv).*\\|.*group-object.*status' }
      ]
    },
    {
      id: 'mis-audit',
      level: 'advanced',
      title: 'Integrity & Security Audit',
      description: 'Back up notes, hash the backup copy, and inspect your script execution policy.',
      steps: [
        { label: 'Copy notes.txt to notes-backup.txt', sampleCommand: 'Copy-Item notes.txt -Destination notes-backup.txt', matchPattern: '^(copy-item|cp|cpi).*notes\\.txt.*notes-backup\\.txt' },
        { label: 'Compute SHA256 hash of notes-backup.txt', sampleCommand: 'Get-FileHash notes-backup.txt -Algorithm SHA256', matchPattern: '^get-filehash.*notes-backup\\.txt' },
        { label: 'Check all execution policy scopes', sampleCommand: 'Get-ExecutionPolicy -List', matchPattern: '^get-executionpolicy.*-list' }
      ]
    }
  ],
  quizzes: {
    beginner: [
      {
        q: 'Which parameter shows only copy-ready usage examples in Get-Help?',
        options: ['-ShowSamples', '-Examples', '-Usage', '-Quick'],
        answer: 1,
        explanation: 'Get-Help <cmdlet> -Examples skips dense syntax definitions and shows practical usage examples.'
      },
      {
        q: 'What does PowerShell do with a file deleted by Remove-Item?',
        options: [
          'Moves it to the Recycle Bin',
          'Archives it in $HOME\\.trash',
          'Deletes it permanently immediately',
          'Renames it to .deleted'
        ],
        answer: 2,
        explanation: 'Remove-Item bypasses the Recycle Bin and deletes permanently. Preview first with -WhatIf!'
      },
      {
        q: 'Which command appends a new line to a file without erasing existing text?',
        options: ['Set-Content', 'Add-Content', 'New-Item', 'Clear-Content'],
        answer: 1,
        explanation: 'Add-Content appends safely; Set-Content overwrites the entire file.'
      },
      {
        q: 'Which parameter lets you preview a command without actually making changes?',
        options: ['-DryRun', '-Test', '-Preview', '-WhatIf'],
        answer: 3,
        explanation: '-WhatIf prints exactly what PowerShell would do without altering files or system state.'
      },
      {
        q: 'What is the lowercase "mm" format specifier in Get-Date -Format "yyyy-mm-dd"?',
        options: ['Month (01-12)', 'Minutes (00-59)', 'Milliseconds', 'Meridiem (AM/PM)'],
        answer: 1,
        explanation: 'Lowercase mm is minutes! Always use uppercase MM for months: Get-Date -Format "yyyy-MM-dd".'
      }
    ],
    intermediate: [
      {
        q: 'What does PowerShell pass through the pipeline (|)?',
        options: ['Raw UTF-8 text lines', 'CSV strings', 'Structured .NET objects', 'Binary byte streams'],
        answer: 2,
        explanation: 'PowerShell passes rich objects with typed properties and methods—inspect them with Get-Member.'
      },
      {
        q: 'Which operator tests equality in PowerShell?',
        options: ['=', '==', '-eq', '-is'],
        answer: 2,
        explanation: 'Single = assigns variables. Always use -eq (case-insensitive) or -ceq (case-sensitive) to compare values.'
      },
      {
        q: 'Why should Format-Table only be placed at the very END of a pipeline?',
        options: [
          'It runs very slowly',
          'It converts data objects into formatting objects that break Export-Csv and filtering',
          'It requires Administrator rights',
          'It only accepts strings'
        ],
        answer: 1,
        explanation: 'Remember the golden rule: Filter Left, Format Right!'
      },
      {
        q: 'What is the default maximum serialization depth of ConvertTo-Json?',
        options: ['2', '5', '10', 'Unlimited'],
        answer: 0,
        explanation: 'ConvertTo-Json defaults to -Depth 2, which silently truncates deeply nested objects unless you pass a higher depth.'
      },
      {
        q: 'Which cmdlet inspects a command’s object type, properties, and methods?',
        options: ['Get-Type', 'Get-Member', 'Get-Object', 'Format-List'],
        answer: 1,
        explanation: 'Piping any command into Get-Member (alias gm) reveals every hidden property and method.'
      }
    ],
    advanced: [
      {
        q: 'How do you access a local variable inside Invoke-Command or ForEach-Object -Parallel?',
        options: ['$global:var', '$local:var', '$using:var', '$env:var'],
        answer: 2,
        explanation: 'The $using: scope modifier cleanly brings a caller-scope variable into remote or parallel runspaces.'
      },
      {
        q: 'Why is Get-WinEvent -FilterHashtable much faster than Get-WinEvent | Where-Object?',
        options: [
          'It skips old logs automatically',
          'Filtering happens inside the OS event engine before objects are returned',
          'It disables timestamps',
          'It uses parallel threads'
        ],
        answer: 1,
        explanation: 'Pushing filters into -FilterHashtable avoids deserializing thousands of irrelevant events into memory.'
      },
      {
        q: 'Which cmdlet automatically parses JSON responses from a REST API into objects?',
        options: ['Invoke-WebRequest', 'Invoke-RestMethod', 'Test-NetConnection', 'Get-Content'],
        answer: 1,
        explanation: 'Invoke-RestMethod (alias irm) automatically deserializes JSON/XML payloads into PowerShell objects.'
      },
      {
        q: 'Which ExecutionPolicy + Scope safely lets you run your own local scripts without Admin?',
        options: [
          'Bypass at LocalMachine',
          'Unrestricted at LocalMachine',
          'RemoteSigned at CurrentUser',
          'Restricted at Process'
        ],
        answer: 2,
        explanation: 'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser balances convenience and safety without needing elevation.'
      },
      {
        q: 'Which Trace-Command source reveals how pipeline inputs attach to cmdlet parameters?',
        options: ['PipelineFlow', 'ParameterBinding', 'InputMapper', 'CommandTrace'],
        answer: 1,
        explanation: 'Trace-Command -Name ParameterBinding -Expression { ... } -PSHost shows every step of argument binding.'
      }
    ]
  }
};
