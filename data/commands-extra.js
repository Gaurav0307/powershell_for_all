'use strict';

module.exports = [
  // ==================== NEW BEGINNER (6 -> total 24) ====================
  {
    id: 'clear-content',
    name: 'Clear-Content',
    verb: 'Clear',
    noun: 'Content',
    level: 'beginner',
    category: 'Text & Data',
    aliases: ['clc'],
    version: '5.1 & 7+',
    safety: 'destructive',
    requiresAdmin: false,
    synopsis: 'Erases all text inside a file while keeping the file itself and its permissions intact.',
    description: 'Unlike `Remove-Item`, Clear-Content keeps the empty file on disk — making it perfect for truncating oversized log files without breaking running apps that hold a handle or specific permissions on the file.',
    syntax: [
      'Clear-Content [-Path] <string[]> [-Force] [-WhatIf] [-Confirm]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Path to the file(s) whose contents will be cleared.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Allows clearing read-only or hidden files.' },
      { name: '-WhatIf', type: 'Switch', required: false, pipeline: false, description: 'Previews which files would be emptied without altering them.' }
    ],
    examples: [
      {
        title: 'Preview emptying a log file safely',
        command: 'Clear-Content Logs\\app.log -WhatIf',
        explanation: 'Always confirm target paths with `-WhatIf` before wiping file contents.',
        output: 'What if: Performing the operation "Clear Content" on target "C:\\Users\\Learner\\Logs\\app.log".',
        tryable: true
      },
      {
        title: 'Truncate a temp cache file in place',
        command: 'Clear-Content cache.tmp',
        explanation: 'Leaves `cache.tmp` in place at 0 bytes.',
        output: '(Cleared contents of cache.tmp)',
        tryable: true
      },
      {
        title: 'Empty all log files in a folder',
        command: 'Clear-Content -Path Logs\\*.log -Confirm',
        explanation: 'Uses `-Confirm` so you approve every file before wiping it.',
        output: 'Confirm\nAre you sure you want to perform this action?',
        tryable: false
      }
    ],
    related: ['get-content', 'set-content', 'remove-item'],
    tips: [
      'Use `Clear-Content` instead of `Remove-Item` when you want to preserve file NTFS permissions or keep a file path present.'
    ],
    mistakes: [
      'Running `Clear-Content *.log` without `-WhatIf` — wiped text cannot be undone.'
    ],
    safetyNote: 'Permanently empties the file immediately with no undo. Always preview with `-WhatIf` first.'
  },
  {
    id: 'out-file',
    name: 'Out-File',
    verb: 'Out',
    noun: 'File',
    level: 'beginner',
    category: 'Text & Data',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Saves formatted command output directly to a text file with explicit encoding control.',
    description: 'Out-File powers PowerShell’s `>` redirection operator, letting you capture formatted tables and terminal output into a file — with extra switches like `-Append`, `-Encoding`, and `-NoClobber`.',
    syntax: [
      '<Command> | Out-File [-FilePath] <string> [-Append] [-Encoding <Encoding>] [-NoClobber]'
    ],
    parameters: [
      { name: '-FilePath', type: 'String', required: true, pipeline: false, description: 'Destination text file path.' },
      { name: '-Append', type: 'Switch', required: false, pipeline: false, description: 'Adds output to the end instead of overwriting.' },
      { name: '-Encoding', type: 'Encoding', required: false, pipeline: false, description: 'Text encoding (PowerShell 7+ defaults to UTF-8).' },
      { name: '-NoClobber', type: 'Switch', required: false, pipeline: false, description: 'Refuses to overwrite an existing file.' }
    ],
    examples: [
      {
        title: 'Save a directory listing to a text report',
        command: 'Get-ChildItem | Out-File -FilePath listing.txt -Encoding UTF8',
        explanation: 'Writes the formatted table output cleanly as UTF-8 text.',
        output: '(Saved output to listing.txt)',
        tryable: false
      },
      {
        title: 'Append process snapshot without erasing earlier runs',
        command: 'Get-Process | Select-Object -First 3 | Out-File -FilePath snapshot.txt -Append',
        explanation: '`-Append` keeps previous output intact (like `>>`).',
        output: '(Appended to snapshot.txt)',
        tryable: false
      },
      {
        title: 'Protect an existing file from accidental overwrite',
        command: 'Get-Date | Out-File -FilePath report.txt -NoClobber',
        explanation: 'Throws a safe error instead of overwriting `report.txt` if it already exists.',
        output: 'Out-File: The file C:\\Users\\Learner\\report.txt already exists.',
        tryable: false
      }
    ],
    related: ['set-content', 'add-content', 'export-csv', 'tee-object'],
    tips: [
      'Use `Out-File` for human-readable formatted snapshots; use `Export-Csv` or `ConvertTo-Json` when another program will parse the file.'
    ],
    mistakes: [
      'Trying to re-import an `Out-File` table back into PowerShell as objects (text loses object types).'
    ]
  },
  {
    id: 'write-output',
    name: 'Write-Output',
    verb: 'Write',
    noun: 'Output',
    level: 'beginner',
    category: 'Basics & Output',
    aliases: ['echo', 'write'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Sends objects into the PowerShell pipeline (the proper way to return data from functions).',
    description: 'Unlike `Write-Host` (which prints only to the human screen), Write-Output emits real objects onto the Success stream so the next command in a pipeline — or a variable assignment — can capture and process them.',
    syntax: [
      'Write-Output [-InputObject] <psobject[]> [-NoEnumerate]'
    ],
    parameters: [
      { name: '-InputObject', type: 'PSObject[]', required: true, pipeline: true, description: 'String, number, or object(s) to send down the pipeline.' },
      { name: '-NoEnumerate', type: 'Switch', required: false, pipeline: false, description: 'Passes an array as a single object instead of unwrapping elements one by one.' }
    ],
    examples: [
      {
        title: 'Send a string down the pipeline',
        command: 'Write-Output "Hello PowerShell" | Get-Member -MemberType Property',
        explanation: 'Because `Write-Output` emits real objects, the next command can inspect its `.Length` property.',
        output: '   TypeName: System.String\n\nName    MemberType  Definition\n----    ----------  ----------\nLength  Property    int Length {get;}',
        tryable: false
      },
      {
        title: 'Capture output inside a variable',
        command: '$msg = Write-Output "Build Ready"',
        explanation: 'Unlike `Write-Host`, `$msg` actually captures `"Build Ready"`.',
        output: '(Saved 1 item(s) to $msg)',
        tryable: false
      },
      {
        title: 'Use the familiar echo alias',
        command: 'echo "Checking logs..."',
        explanation: '`echo` is a built-in alias pointing straight to `Write-Output`.',
        output: 'Checking logs...',
        tryable: false
      }
    ],
    related: ['write-host', 'get-member', 'clear-host'],
    tips: [
      'Inside functions, any uncaptured value is emitted implicitly — use `Write-Output` when you want intent to be crystal clear.'
    ],
    mistakes: [
      'Using `Write-Host` inside a helper function and wondering why piping its output returns nothing.'
    ]
  },
  {
    id: 'get-random',
    name: 'Get-Random',
    verb: 'Get',
    noun: 'Random',
    level: 'beginner',
    category: 'Basics & Output',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Generates random numbers or picks random items / shuffles collections cleanly.',
    description: 'Get-Random is handy for quick jitter delays, picking raffle winners, sampling test data, or shuffling arrays with `-Shuffle` in PowerShell 7+.',
    syntax: [
      'Get-Random [[-Maximum] <int>] [-Minimum <int>]',
      'Get-Random [-InputObject] <object[]> [-Count <int>] [-Shuffle]'
    ],
    parameters: [
      { name: '-Minimum', type: 'Int32', required: false, pipeline: false, description: 'Inclusive lower bound for random numbers.' },
      { name: '-Maximum', type: 'Int32', required: false, pipeline: false, description: 'Exclusive upper bound (e.g., `-Maximum 10` returns 0..9).' },
      { name: '-Count', type: 'Int32', required: false, pipeline: false, description: 'Number of unique items to pick from `-InputObject`.' },
      { name: '-Shuffle', type: 'Switch', required: false, pipeline: false, description: 'PowerShell 7+: returns the entire list in randomized order.' }
    ],
    examples: [
      {
        title: 'Roll a 6-sided die',
        command: 'Get-Random -Minimum 1 -Maximum 7',
        explanation: 'Remember `-Maximum` is **exclusive**, so use `7` to get values `1` through `6`.',
        output: '4',
        tryable: true
      },
      {
        title: 'Pick a random number below 100',
        command: 'Get-Random -Maximum 100',
        explanation: 'Returns an integer from `0` to `99`.',
        output: '63',
        tryable: true
      },
      {
        title: 'Pick a random service to inspect',
        command: 'Get-Service | Get-Random -Count 1',
        explanation: 'Pipes any object collection into `Get-Random` for quick sampling.',
        output: 'Status   Name      DisplayName\n------   ----      -----------\nRunning  Dnscache  DNS Client',
        tryable: true
      }
    ],
    related: ['start-sleep', 'select-object', 'sort-object'],
    tips: [
      'For cryptographic tokens or passwords, use `[System.Security.Cryptography.RandomNumberGenerator]` instead of `Get-Random`.'
    ],
    mistakes: [
      'Passing `-Maximum 6` expecting to roll a 6 — the upper bound is exclusive, so the highest result is `5`.'
    ]
  },
  {
    id: 'start-sleep',
    name: 'Start-Sleep',
    verb: 'Start',
    noun: 'Sleep',
    level: 'beginner',
    category: 'Basics & Output',
    aliases: ['sleep'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Pauses execution of a command or script for a specified number of seconds or milliseconds.',
    description: 'Start-Sleep is essential for retry loops, waiting for a service to finish booting, or polling an API gently without hammering rate limits.',
    syntax: [
      'Start-Sleep [-Seconds] <double>',
      'Start-Sleep -Milliseconds <int>'
    ],
    parameters: [
      { name: '-Seconds', type: 'Double', required: false, pipeline: false, description: 'Duration in seconds (supports decimals like `0.5`).' },
      { name: '-Milliseconds', type: 'Int32', required: false, pipeline: false, description: 'Duration in milliseconds for sub-second delays.' }
    ],
    examples: [
      {
        title: 'Pause for 3 seconds between steps',
        command: 'Start-Sleep -Seconds 3',
        explanation: 'Halts the script cleanly for 3 seconds (press `Ctrl+C` anytime to abort).',
        output: '(Paused for 3s.)',
        tryable: false
      },
      {
        title: 'Short sub-second retry delay',
        command: 'Start-Sleep -Milliseconds 250',
        explanation: 'Ideal for light polling loops checking local ports or background jobs.',
        output: '(Paused for 250ms.)',
        tryable: false
      },
      {
        title: 'Add random jitter before retrying an API',
        command: 'Start-Sleep -Seconds (Get-Random -Minimum 1 -Maximum 5)',
        explanation: 'Prevents many clients from retrying a busy server at the exact same second.',
        output: '(Paused for 1-4 seconds.)',
        tryable: false
      }
    ],
    related: ['get-random', 'start-job', 'measure-command'],
    tips: [
      'In PowerShell 7.3+, you can also pass a `TimeSpan` using `-Duration (New-TimeSpan -Minutes 2)`.'
    ],
    mistakes: [
      'Forgetting `-Milliseconds` and accidentally typing `Start-Sleep 500` (sleeps for 8+ minutes instead of half a second!).'
    ]
  },
  {
    id: 'get-history',
    name: 'Get-History',
    verb: 'Get',
    noun: 'History',
    level: 'beginner',
    category: 'Help & Discovery',
    aliases: ['h', 'history', 'ghy'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Lists the commands you have executed during the current PowerShell session.',
    description: 'Get-History gives you a numbered log of every command typed in this terminal window so you can review your steps, turn them into a script, or re-run an earlier entry with `Invoke-History <Id>`.',
    syntax: [
      'Get-History [[-Id] <long[]>] [[-Count] <int>]'
    ],
    parameters: [
      { name: '-Id', type: 'Int64[]', required: false, pipeline: false, description: 'Shows a specific history entry by its numeric ID.' },
      { name: '-Count', type: 'Int32', required: false, pipeline: false, description: 'Displays only the most recent N commands.' }
    ],
    examples: [
      {
        title: 'View recent commands in this session',
        command: 'Get-History',
        explanation: 'Prints the session history table with numeric IDs and exact command lines.',
        output: 'Id  CommandLine\n--  -----------\n1   Get-ChildItem\n2   Get-Service | Where-Object Status -eq Running',
        tryable: true
      },
      {
        title: 'Filter your history for specific commands',
        command: 'Get-History | Where-Object CommandLine -like "*Service*"',
        explanation: 'Because history entries are objects, you can filter them with `Where-Object`!',
        output: 'Id  CommandLine\n--  -----------\n2   Get-Service | Where-Object Status -eq Running',
        tryable: true
      },
      {
        title: 'Search persistent history across past sessions',
        command: 'Get-Content (Get-PSReadLineOption).HistorySavePath -Tail 20',
        explanation: 'Reads the last 20 commands saved by PSReadLine across terminal restarts.',
        output: '(Last 20 persistent commands.)',
        tryable: false
      }
    ],
    related: ['get-command', 'get-help', 'start-transcript'],
    tips: [
      'Press `Ctrl+R` in an interactive terminal to fuzzy-search your full cross-session command history instantly.'
    ],
    mistakes: [
      'Expecting `Get-History` to show commands from yesterday — it only tracks the *current* session; use PSReadLine’s history file for older sessions.'
    ]
  },

  // ==================== NEW INTERMEDIATE (6 -> total 24) ====================
  {
    id: 'join-path',
    name: 'Join-Path',
    verb: 'Join',
    noun: 'Path',
    level: 'intermediate',
    category: 'Files & Folders',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Safely combines a parent path and child path using the correct OS separator (`\\` or `/`).',
    description: 'Stop concatenating paths with fragile string math like `"$dir\\$file"`. Join-Path handles trailing slashes automatically and adapts separators seamlessly across Windows, Linux, and macOS.',
    syntax: [
      'Join-Path [-Path] <string[]> [-ChildPath] <string> [-AdditionalChildPath <string[]>] [-Resolve]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Parent folder path.' },
      { name: '-ChildPath', type: 'String', required: true, pipeline: false, description: 'Child folder or filename to append.' },
      { name: '-AdditionalChildPath', type: 'String[]', required: false, pipeline: false, description: 'PowerShell 7+: extra nested path segments.' },
      { name: '-Resolve', type: 'Switch', required: false, pipeline: false, description: 'Verifies the resulting path exists and returns its resolved form.' }
    ],
    examples: [
      {
        title: 'Combine a folder and filename safely',
        command: 'Join-Path Logs app.log',
        explanation: 'Automatically inserts the OS path separator without double slashes.',
        output: 'Logs\\app.log',
        tryable: true
      },
      {
        title: 'Build a path from your current location',
        command: 'Join-Path C:\\Users\\Learner Documents\\config.json',
        explanation: 'Keeps scripts clean and readable on every OS.',
        output: 'C:\\Users\\Learner\\Documents\\config.json',
        tryable: true
      },
      {
        title: 'Join multiple nested segments (PS 7+)',
        command: 'Join-Path $PSScriptRoot "data" "exports" "report.csv"',
        explanation: 'Combines 3+ segments cleanly relative to the running script.',
        output: 'C:\\Projects\\data\\exports\\report.csv',
        tryable: false
      }
    ],
    related: ['split-path', 'resolve-path', 'test-path'],
    tips: [
      'Always use `Join-Path` inside reusable cross-platform scripts instead of hardcoded `\\` backslashes.'
    ],
    mistakes: [
      'Passing multiple child segments to Windows PowerShell 5.1 — `-AdditionalChildPath` was introduced in PowerShell 6/7+.'
    ]
  },
  {
    id: 'split-path',
    name: 'Split-Path',
    verb: 'Split',
    noun: 'Path',
    level: 'intermediate',
    category: 'Files & Folders',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Extracts the parent folder, filename (`-Leaf`), base name, or extension from a path string.',
    description: 'Split-Path cleanly tears apart file paths without error-prone regex or `.Substring()` calls. In PowerShell 7+, `-LeafBase` and `-Extension` make renaming logic effortless.',
    syntax: [
      'Split-Path [-Path] <string[]> [-Parent | -Leaf | -Qualifier | -LeafBase | -Extension]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Full or relative file path to inspect.' },
      { name: '-Parent', type: 'Switch', required: false, pipeline: false, description: 'Returns the containing directory (default).' },
      { name: '-Leaf', type: 'Switch', required: false, pipeline: false, description: 'Returns only the filename and extension.' },
      { name: '-Extension', type: 'Switch', required: false, pipeline: false, description: 'PowerShell 7+: returns only the `.ext` extension.' },
      { name: '-LeafBase', type: 'Switch', required: false, pipeline: false, description: 'PowerShell 7+: returns filename without extension.' }
    ],
    examples: [
      {
        title: 'Get just the filename from a full path',
        command: 'Split-Path Logs\\app.log -Leaf',
        explanation: 'Extracts `app.log` cleanly regardless of folder depth.',
        output: 'app.log',
        tryable: true
      },
      {
        title: 'Get the parent folder of a file',
        command: 'Split-Path C:\\Users\\Learner\\Logs\\app.log -Parent',
        explanation: 'Strips the filename and returns the directory path.',
        output: 'C:\\Users\\Learner\\Logs',
        tryable: true
      },
      {
        title: 'Extract just the extension (PS 7+)',
        command: 'Split-Path Documents\\config.json -Extension',
        explanation: 'Returns `.json` without string splitting.',
        output: '.json',
        tryable: true
      }
    ],
    related: ['join-path', 'resolve-path', 'rename-item'],
    tips: [
      'Even if a path does not exist on disk yet, `Split-Path` still parses it cleanly as a string.'
    ],
    mistakes: [
      'Using `-Extension` or `-LeafBase` in Windows PowerShell 5.1 (those flags require PowerShell 6/7+).'
    ]
  },
  {
    id: 'resolve-path',
    name: 'Resolve-Path',
    verb: 'Resolve',
    noun: 'Path',
    level: 'intermediate',
    category: 'Files & Folders',
    aliases: ['rvpa'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Resolves relative paths (`..`, `.`) and wildcards into canonical full paths.',
    description: 'Resolve-Path expands shorthand paths into unambiguous absolute locations — super helpful for logging exact targets before copying or deleting files.',
    syntax: [
      'Resolve-Path [-Path] <string[]> [-Relative]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Relative path or wildcard pattern to expand.' },
      { name: '-Relative', type: 'Switch', required: false, pipeline: false, description: 'Returns path relative to your current working directory.' }
    ],
    examples: [
      {
        title: 'Expand a relative file path to its full path',
        command: 'Resolve-Path notes.txt',
        explanation: 'Confirms the exact canonical path on disk.',
        output: 'Path\n----\nC:\\Users\\Learner\\notes.txt',
        tryable: true
      },
      {
        title: 'Expand wildcard matches',
        command: 'Resolve-Path Logs\\*.log',
        explanation: 'Lists every real file path matching the wildcard pattern.',
        output: 'Path\n----\nC:\\Users\\Learner\\Logs\\app.log',
        tryable: true
      },
      {
        title: 'Get a clean plain string for external CLI tools',
        command: '(Resolve-Path .).Path',
        explanation: 'Extracts the string value from the returned `PathInfo` object.',
        output: 'C:\\Users\\Learner',
        tryable: false
      }
    ],
    related: ['join-path', 'split-path', 'test-path', 'get-location'],
    tips: [
      '`Resolve-Path` throws a non-terminating error if the path does not exist — use `Test-Path` first if existence is uncertain.'
    ],
    mistakes: [
      'Forgetting `.Path` when passing `Resolve-Path` output to a native app or .NET method expecting a plain string.'
    ]
  },
  {
    id: 'compare-object',
    name: 'Compare-Object',
    verb: 'Compare',
    noun: 'Object',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['diff', 'compare'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Compares two sets of objects or text files and highlights exact differences (`<=` vs `=>`).',
    description: 'Compare-Object is PowerShell’s object-aware diff tool. Compare config files, snapshots of running services, or CSV user lists to instantly see what was added (`=>`) or removed (`<=`).',
    syntax: [
      'Compare-Object [-ReferenceObject] <psobject[]> [-DifferenceObject] <psobject[]> [-Property <object[]>] [-IncludeEqual]'
    ],
    parameters: [
      { name: '-ReferenceObject', type: 'PSObject[]', required: true, pipeline: false, description: 'Baseline ("before") collection.' },
      { name: '-DifferenceObject', type: 'PSObject[]', required: true, pipeline: false, description: 'New ("after") collection to compare against baseline.' },
      { name: '-Property', type: 'Object[]', required: false, pipeline: false, description: 'Compares objects by specific property names (e.g., `Name`, `Status`).' },
      { name: '-IncludeEqual', type: 'Switch', required: false, pipeline: false, description: 'Also displays matching items tagged `==`.' }
    ],
    examples: [
      {
        title: 'Compare two text files line by line',
        command: 'Compare-Object (Get-Content old.txt) (Get-Content new.txt)',
        explanation: '`=>` marks lines only in `new.txt`; `<=` marks lines only in `old.txt`.',
        output: 'InputObject   SideIndicator\n-----------   -------------\nAdded line    =>\nRemoved line  <=',
        tryable: false
      },
      {
        title: 'Compare two service snapshots by Name and Status',
        command: 'Compare-Object $before $after -Property Name, Status',
        explanation: 'Instantly flags any service that started or stopped during maintenance.',
        output: 'Name     Status   SideIndicator\n----     ------   -------------\nSpooler  Stopped  =>\nSpooler  Running  <=',
        tryable: false
      },
      {
        title: 'Show both matching and differing items',
        command: 'Compare-Object @("A","B","C") @("B","C","D") -IncludeEqual',
        explanation: 'Tags unchanged values with `==` alongside differences.',
        output: 'InputObject  SideIndicator\n-----------  -------------\nB            ==\nC            ==\nD            =>\nA            <=',
        tryable: false
      }
    ],
    related: ['select-string', 'group-object', 'get-content'],
    tips: [
      'Remember the arrows point *toward* the side containing the item: `=>` means DifferenceObject, `<=` means ReferenceObject.'
    ],
    mistakes: [
      'Passing file paths directly (`Compare-Object a.txt b.txt`) — it compares the two filename strings instead of file contents! Wrap with `Get-Content`.'
    ]
  },
  {
    id: 'get-variable',
    name: 'Get-Variable',
    verb: 'Get',
    noun: 'Variable',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['gv'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Displays variables and their current values in the active PowerShell session.',
    description: 'Get-Variable inspects both your custom variables (`$procs`, `$config`) and built-in automatic variables (`$PSVersionTable`, `$HOME`, `$Error`) — super helpful while debugging interactive pipelines.',
    syntax: [
      'Get-Variable [[-Name] <string[]>] [-ValueOnly] [-Scope <string>]'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: false, pipeline: false, description: 'Variable name without the leading `$` sign (supports wildcards).' },
      { name: '-ValueOnly', type: 'Switch', required: false, pipeline: false, description: 'Returns only the raw value instead of the PSVariable object.' },
      { name: '-Scope', type: 'String', required: false, pipeline: false, description: 'Limits inspection to `Local`, `Script`, or `Global`.' }
    ],
    examples: [
      {
        title: 'List all variables in your current session',
        command: 'Get-Variable',
        explanation: 'Shows variable names and current values without the `$` prefix.',
        output: 'Name            Value\n----            -----\nPSVersionTable  [2 items]\nHOME            C:\\Users\\Learner',
        tryable: true
      },
      {
        title: 'Inspect variables matching a keyword',
        command: 'Get-Variable -Name HOME',
        explanation: 'Quickly checks the value of a single variable.',
        output: 'Name  Value\n----  -----\nHOME  C:\\Users\\Learner',
        tryable: true
      },
      {
        title: 'Fetch a variable value dynamically by name',
        command: 'Get-Variable -Name "HOME" -ValueOnly',
        explanation: 'Handy when variable names come from config or user input.',
        output: 'C:\\Users\\Learner',
        tryable: false
      }
    ],
    related: ['get-member', 'get-history', 'trace-command'],
    tips: [
      'Pass the variable name *without* `$`: `Get-Variable procs`, not `Get-Variable $procs`!'
    ],
    mistakes: [
      'Including the `$` symbol — PowerShell expands `$procs` into its value before passing it to `Get-Variable`.'
    ]
  },
  {
    id: 'tee-object',
    name: 'Tee-Object',
    verb: 'Tee',
    noun: 'Object',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['tee'],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Splits a pipeline in two — saving output to a file or variable while also passing it onward.',
    description: 'Named after a T-pipe fitting, Tee-Object lets you log intermediate pipeline data *without* interrupting the flow to your console or the next cmdlet.',
    syntax: [
      '<Command> | Tee-Object [-FilePath] <string> [-Append]',
      '<Command> | Tee-Object -Variable <string>'
    ],
    parameters: [
      { name: '-FilePath', type: 'String', required: false, pipeline: false, description: 'Text file to capture a copy of the output.' },
      { name: '-Variable', type: 'String', required: false, pipeline: false, description: 'Variable name (no `$`) to store the live objects.' },
      { name: '-Append', type: 'Switch', required: false, pipeline: false, description: 'Appends to an existing file instead of overwriting.' }
    ],
    examples: [
      {
        title: 'Save processes to a file AND display them on screen',
        command: 'Get-Process | Sort-Object CPU -Descending | Tee-Object -FilePath cpu.txt',
        explanation: 'Writes `cpu.txt` while still printing the sorted list to your terminal.',
        output: '(Writes cpu.txt AND prints table on screen.)',
        tryable: false
      },
      {
        title: 'Stash objects in a variable mid-pipeline',
        command: 'Get-Service | Where-Object Status -eq Running | Tee-Object -Variable runningSvcs | Measure-Object',
        explanation: 'Counts running services *and* keeps the full objects in `$runningSvcs` for later use.',
        output: 'Count : 5',
        tryable: false
      },
      {
        title: 'Append live log output while still filtering',
        command: 'Select-String Logs\\app.log "ERROR" | Tee-Object -FilePath errors.txt -Append',
        explanation: 'Captures matched errors persistently while keeping console visibility.',
        output: 'Logs\\app.log:3:[ERROR] Connection timeout to replica-02',
        tryable: false
      }
    ],
    related: ['out-file', 'export-csv', 'measure-object'],
    tips: [
      'When using `-Variable`, omit the `$` sign — write `-Variable results`, not `-Variable $results`.'
    ],
    mistakes: [
      'Putting `Format-Table` before `Tee-Object -Variable` — keep objects unformatted so the saved variable stays usable.'
    ]
  },

  // ==================== NEW ADVANCED (6 -> total 24) ====================
  {
    id: 'get-psdrive',
    name: 'Get-PSDrive',
    verb: 'Get',
    noun: 'PSDrive',
    level: 'advanced',
    category: 'System & WMI/CIM',
    aliases: ['gdr'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Lists all mounted PowerShell drives including disks, Environment (`Env:`), Variables, and Registry.',
    description: 'One of PowerShell’s superpowers is treating non-filesystem stores as navigable drives. Get-PSDrive shows free/used storage on filesystem drives alongside virtual drives like `Env:`, `Alias:`, `Variable:`, and `HKLM:`.',
    syntax: [
      'Get-PSDrive [[-Name] <string[]>] [-PSProvider <string[]>]'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: false, pipeline: false, description: 'Specific drive name without colon (e.g., `C`, `Env`).' },
      { name: '-PSProvider', type: 'String[]', required: false, pipeline: false, description: 'Filters by provider such as `FileSystem`, `Environment`, or `Registry`.' }
    ],
    examples: [
      {
        title: 'List all available PowerShell drives',
        command: 'Get-PSDrive',
        explanation: 'Displays filesystem space alongside virtual drives like `Env`, `Alias`, and `Variable`.',
        output: 'Name   Used (GB)  Free (GB)  Provider     Root\n----   ---------  ---------  --------     ----\nC         128.40     348.20  FileSystem   C:\\\nEnv                          Environment\nAlias                        Alias',
        tryable: true
      },
      {
        title: 'Show only filesystem drives with free space',
        command: 'Get-PSDrive -PSProvider FileSystem',
        explanation: 'Clean quick disk-space check across all mounted volumes.',
        output: 'Name   Used (GB)  Free (GB)  Provider     Root\n----   ---------  ---------  --------     ----\nC         128.40     348.20  FileSystem   C:\\',
        tryable: true
      },
      {
        title: 'Check remaining space on drive C only',
        command: 'Get-PSDrive C | Select-Object Name, Free, Used',
        explanation: 'Returns raw byte counts ideal for alerting scripts.',
        output: 'Name   Free          Used\n----   ----          ----\nC      373876948992  137868443648',
        tryable: false
      }
    ],
    related: ['get-location', 'set-location', 'get-ciminstance'],
    tips: [
      'Remember `Get-PSDrive` names do **not** include a trailing colon (`Get-PSDrive C`, not `C:`).'
    ],
    mistakes: [
      'Passing `C:` instead of `C` — triggers a "Cannot find drive" error.'
    ]
  },
  {
    id: 'get-module',
    name: 'Get-Module',
    verb: 'Get',
    noun: 'Module',
    level: 'advanced',
    category: 'Scripting & Automation',
    aliases: ['gmo'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Lists PowerShell modules currently loaded in memory or installed on disk (`-ListAvailable`).',
    description: 'Modules bundle related cmdlets (like `Microsoft.PowerShell.Utility`, `Az`, or `Pester`). Get-Module verifies exact versions, source paths, and exported commands when debugging scripts.',
    syntax: [
      'Get-Module [[-Name] <string[]>] [-ListAvailable] [-Refresh]'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: false, pipeline: false, description: 'Module name or wildcard pattern.' },
      { name: '-ListAvailable', type: 'Switch', required: false, pipeline: false, description: 'Shows all installed modules on disk, even if not yet imported.' },
      { name: '-Refresh', type: 'Switch', required: false, pipeline: false, description: 'Reloads module metadata from disk.' }
    ],
    examples: [
      {
        title: 'Inspect modules currently loaded in memory',
        command: 'Get-Module',
        explanation: 'Shows exact loaded version and exported command count.',
        output: 'ModuleType  Version  Name\n----------  -------  ----\nManifest    7.0.0.0  Microsoft.PowerShell.Management\nManifest    7.0.0.0  Microsoft.PowerShell.Utility',
        tryable: false
      },
      {
        title: 'Check if a module is installed and which version',
        command: 'Get-Module -ListAvailable -Name *PSReadLine*',
        explanation: 'Verifies installed versions across `$env:PSModulePath`.',
        output: 'ModuleType  Version  Name        ExportedCommands\n----------  -------  ----        ----------------\nScript      2.3.5    PSReadLine  {Get-PSReadLineKeyHandler, ...}',
        tryable: false
      },
      {
        title: 'List every command exported by a module',
        command: 'Get-Command -Module Microsoft.PowerShell.Utility',
        explanation: 'Pair `Get-Module` with `Get-Command -Module` to explore new tools quickly.',
        output: '(Lists all utility cmdlets.)',
        tryable: false
      }
    ],
    related: ['import-module', 'install-module', 'get-command'],
    tips: [
      'Check `$env:PSModulePath` if PowerShell fails to locate a module you installed manually.'
    ],
    mistakes: [
      'Forgetting `-ListAvailable` and assuming a module is missing simply because PowerShell has not auto-loaded it yet.'
    ]
  },
  {
    id: 'import-module',
    name: 'Import-Module',
    verb: 'Import',
    noun: 'Module',
    level: 'advanced',
    category: 'Scripting & Automation',
    aliases: ['ipmo'],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Explicitly loads a PowerShell module or `.psm1` file into the current session.',
    description: 'Although PowerShell auto-loads installed modules on first use, Import-Module is vital for loading custom local `.psm1` modules, pinning a `-RequiredVersion`, or forcing a fresh reload during module development.',
    syntax: [
      'Import-Module [-Name] <string[]> [-Force] [-PassThru] [-RequiredVersion <version>]'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: true, pipeline: false, description: 'Module name or path to a `.psm1`/`.psd1` file.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Reloads the module from disk even if already imported.' },
      { name: '-PassThru', type: 'Switch', required: false, pipeline: false, description: 'Returns the loaded module object to confirm version.' }
    ],
    examples: [
      {
        title: 'Load a custom local module during development',
        command: 'Import-Module .\\MyTools.psm1 -Force',
        explanation: '`-Force` picks up your latest edits without restarting PowerShell.',
        output: '(Reloaded MyTools.psm1 into session.)',
        tryable: false
      },
      {
        title: 'Pin a specific module version in a CI script',
        command: 'Import-Module Pester -RequiredVersion 5.5.0',
        explanation: 'Guarantees reproducible behavior across developer and CI machines.',
        output: '(Imported Pester v5.5.0.)',
        tryable: false
      },
      {
        title: 'Load a module and display its exported summary',
        command: 'Import-Module Microsoft.PowerShell.Archive -PassThru',
        explanation: 'Confirms successful load and shows the module version immediately.',
        output: 'ModuleType  Version  Name\n----------  -------  ----\nManifest    1.2.5    Microsoft.PowerShell.Archive',
        tryable: false
      }
    ],
    related: ['get-module', 'install-module', 'get-command'],
    tips: [
      'Use `#Requires -Modules @{ ModuleName = "Pester"; ModuleVersion = "5.5.0" }` at the top of scripts to fail fast with a clear message.'
    ],
    mistakes: [
      'Editing a `.psm1` file and re-running functions without passing `-Force` (PowerShell keeps the old copy cached in memory).'
    ]
  },
  {
    id: 'install-module',
    name: 'Install-Module',
    verb: 'Install',
    noun: 'Module',
    level: 'advanced',
    category: 'Scripting & Automation',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'caution',
    requiresAdmin: false,
    synopsis: 'Downloads and installs community or official PowerShell modules from the PowerShell Gallery.',
    description: 'Install-Module is PowerShell’s `npm install` for automation toolkits like `Az`, `Pester`, `PSScriptAnalyzer`, and `ImportExcel`. Using `-Scope CurrentUser` installs cleanly without Administrator elevation.',
    syntax: [
      'Install-Module [-Name] <string[]> [-Scope <CurrentUser | AllUsers>] [-RequiredVersion <string>] [-Force]'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: true, pipeline: false, description: 'Package name on PSGallery (e.g., `Pester`, `ImportExcel`).' },
      { name: '-Scope', type: 'String', required: false, pipeline: false, description: 'Prefer `CurrentUser` (no admin needed) over `AllUsers`.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Overrides existing older version without prompts.' }
    ],
    examples: [
      {
        title: 'Install a module safely without Admin rights',
        command: 'Install-Module -Name Pester -Scope CurrentUser',
        explanation: 'Installs Pester (the PowerShell test framework) under your user profile.',
        output: '(Downloads and installs Pester from PSGallery.)',
        tryable: false
      },
      {
        title: 'Install the Excel helper module',
        command: 'Install-Module -Name ImportExcel -Scope CurrentUser -AllowClobber',
        explanation: 'Lets you generate real `.xlsx` spreadsheets without even having Excel installed.',
        output: '(Installed ImportExcel.)',
        tryable: false
      },
      {
        title: 'Search PSGallery before installing',
        command: 'Find-Module -Name *Slack*',
        explanation: 'Always verify author, version, and download count before trusting a third-party module.',
        output: 'Version  Name     Repository  Description\n-------  ----     ----------  -----------\n1.0.6    PSSlack  PSGallery   PowerShell module for Slack API',
        tryable: false
      }
    ],
    related: ['get-module', 'import-module', 'get-executionpolicy'],
    tips: [
      'In PowerShell 7.4+, check out `Microsoft.PowerShell.PSResourceGet` (`Install-PSResource`) — the faster modern successor to `Install-Module`.'
    ],
    mistakes: [
      'Running `Install-Module` blindly without `-Scope CurrentUser` and hitting permission errors.'
    ],
    safetyNote: 'Downloads third-party code from the internet — inspect the publisher with `Find-Module` before installing.'
  },
  {
    id: 'compress-archive',
    name: 'Compress-Archive',
    verb: 'Compress',
    noun: 'Archive',
    level: 'advanced',
    category: 'Files & Folders',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Bundles files or entire folders into a standard `.zip` archive cross-platform.',
    description: 'Compress-Archive builds `.zip` backups and deployment packages natively without external tools like 7-Zip or WinRAR.',
    syntax: [
      'Compress-Archive -Path <string[]> -DestinationPath <string> [-CompressionLevel <string>] [-Force | -Update]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'File(s), folder(s), or wildcard pattern to zip.' },
      { name: '-DestinationPath', type: 'String', required: true, pipeline: false, description: 'Output `.zip` file path.' },
      { name: '-CompressionLevel', type: 'String', required: false, pipeline: false, description: '`Optimal`, `Fastest`, or `NoCompression`.' },
      { name: '-Update', type: 'Switch', required: false, pipeline: false, description: 'Adds/replaces entries inside an existing `.zip` file.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Overwrites an existing `.zip` archive.' }
    ],
    examples: [
      {
        title: 'Zip an entire folder for backup',
        command: 'Compress-Archive -Path Projects -DestinationPath Projects-backup.zip -Force',
        explanation: 'Creates `Projects-backup.zip` containing the folder and all nested scripts.',
        output: '(Created Projects-backup.zip)',
        tryable: false
      },
      {
        title: 'Zip only log files using wildcards',
        command: 'Compress-Archive -Path Logs\\*.log -DestinationPath logs.zip -CompressionLevel Fastest',
        explanation: 'Quickly archives matching logs with lower CPU overhead.',
        output: '(Created logs.zip)',
        tryable: false
      },
      {
        title: 'Create a date-stamped daily backup archive',
        command: 'Compress-Archive -Path Documents -DestinationPath "backup-$(Get-Date -Format yyyy-MM-dd).zip"',
        explanation: 'Pairs `Get-Date -Format` with `Compress-Archive` for clean daily snapshots.',
        output: '(Created backup-2026-12-26.zip)',
        tryable: false
      }
    ],
    related: ['expand-archive', 'get-filehash', 'copy-item'],
    tips: [
      'Note that `.zip` archives created by `Compress-Archive` have a 2 GB limit on older Windows PowerShell 5.1 (.NET Framework) — use `tar` or 7-Zip for multi-GB archives.'
    ],
    mistakes: [
      'Passing `-DestinationPath backup` without `.zip` — Compress-Archive appends `.zip` or fails when mismatched.'
    ]
  },
  {
    id: 'expand-archive',
    name: 'Expand-Archive',
    verb: 'Expand',
    noun: 'Archive',
    level: 'advanced',
    category: 'Files & Folders',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Extracts files and folders from a `.zip` archive into a destination directory.',
    description: 'Expand-Archive unzips downloaded releases, backup snapshots, or CI artifacts natively on Windows, Linux, and macOS. Missing destination directories are created automatically.',
    syntax: [
      'Expand-Archive [-Path] <string> [-DestinationPath] <string> [-Force]'
    ],
    parameters: [
      { name: '-Path', type: 'String', required: true, pipeline: true, description: 'Path to the `.zip` file to extract.' },
      { name: '-DestinationPath', type: 'String', required: true, pipeline: false, description: 'Target folder (created automatically if missing).' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Overwrites existing files with matching names in the destination.' }
    ],
    examples: [
      {
        title: 'Extract a zip backup into a folder',
        command: 'Expand-Archive -Path Projects-backup.zip -DestinationPath Restored',
        explanation: 'Creates `Restored` automatically and extracts every nested file.',
        output: '(Extracted archive into Restored\\)',
        tryable: false
      },
      {
        title: 'Extract and overwrite older files cleanly',
        command: 'Expand-Archive -Path release.zip -DestinationPath .\\app -Force',
        explanation: 'Useful in deployment scripts replacing previous build artifacts.',
        output: '(Extracted release.zip into .\\app)',
        tryable: false
      },
      {
        title: 'Verify checksum before unzipping a downloaded file',
        command: 'if ((Get-FileHash app.zip).Hash -eq $expected) { Expand-Archive app.zip .\\app }',
        explanation: 'Combines integrity verification with safe extraction.',
        output: '(Extracts only when SHA256 matches.)',
        tryable: false
      }
    ],
    related: ['compress-archive', 'get-filehash', 'invoke-webrequest'],
    tips: [
      'For `.tar.gz` archives on modern Windows/Linux/macOS, use the built-in `tar -xzf file.tar.gz` command.'
    ],
    mistakes: [
      'Running `Expand-Archive` without `-Force` into a folder that already has files from a previous extraction (fails on name collisions).'
    ]
  }
];
