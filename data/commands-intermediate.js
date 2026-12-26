'use strict';

module.exports = [
  {
    id: 'get-member',
    name: 'Get-Member',
    verb: 'Get',
    noun: 'Member',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['gm'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Inspects the exact .NET type, properties, and methods of objects flowing through the pipeline.',
    description: 'Get-Member is the moment PowerShell clicks! Unlike bash where everything is plain text, PowerShell passes structured objects. Pipe any command into `Get-Member` to discover every hidden property and action you can use.',
    syntax: [
      '<Command> | Get-Member [-MemberType <PSMemberTypes>] [-Name <string[]>]'
    ],
    parameters: [
      { name: '-InputObject', type: 'PSObject', required: false, pipeline: true, description: 'Object(s) to inspect.' },
      { name: '-MemberType', type: 'PSMemberTypes', required: false, pipeline: false, description: 'Filters output to `Property`, `Method`, `NoteProperty`, etc.' },
      { name: '-Name', type: 'String[]', required: false, pipeline: false, description: 'Searches member names using wildcards like `*Time*`.' }
    ],
    examples: [
      {
        title: 'Inspect all properties of a DateTime object',
        command: 'Get-Date | Get-Member -MemberType Property',
        explanation: 'Shows properties like DayOfWeek, Year, Ticks, and UtcNow that you can access directly.',
        output: '   TypeName: System.DateTime\n\nName        MemberType Definition\n----        ---------- ----------\nDate        Property   datetime Date {get;}\nDay         Property   int Day {get;}\nDayOfWeek   Property   System.DayOfWeek DayOfWeek {get;}\nHour        Property   int Hour {get;}\nYear        Property   int Year {get;}',
        tryable: true
      }
    ],
    related: ['select-object', 'where-object', 'get-date', 'get-process'],
    tips: [
      'Even when a command prints only 4 columns in the terminal, it often has 30+ properties hidden underneath—`Get-Member` reveals them all.'
    ],
    mistakes: [
      'Using `Get-Member -InputObject $array` inspects the `Object[]` array itself rather than the items inside it; pipe `$array | Get-Member` instead.'
    ]
  },
  {
    id: 'select-object',
    name: 'Select-Object',
    verb: 'Select',
    noun: 'Object',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['select'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Picks specific properties (columns), limits rows with -First/-Last, removes duplicates, or expands nested objects.',
    description: 'Select-Object shapes objects flowing through a pipeline. Use it to trim noisy 40-property objects down to the exact fields you need, grab the top N entries, or create calculated columns.',
    syntax: [
      'Select-Object [[-Property] <object[]>] [-First <int>] [-Last <int>] [-Unique] [-ExpandProperty <string>]'
    ],
    parameters: [
      { name: '-Property', type: 'Object[]', required: false, pipeline: false, description: 'Names of properties to keep (or calculated hashtables `@{Name=...;Expression=...}`).' },
      { name: '-First', type: 'Int32', required: false, pipeline: false, description: 'Takes only the first N objects from the start of the pipeline.' },
      { name: '-Last', type: 'Int32', required: false, pipeline: false, description: 'Takes only the last N objects.' },
      { name: '-ExpandProperty', type: 'String', required: false, pipeline: false, description: 'Unwraps a single property so you get its raw value instead of an object wrapper.' },
      { name: '-Unique', type: 'Switch', required: false, pipeline: false, description: 'Drops duplicate objects from the output.' }
    ],
    examples: [
      {
        title: 'Get the top 3 CPU-consuming processes',
        command: 'Get-Process | Sort-Object CPU -Descending | Select-Object -First 3',
        explanation: 'Combines sorting and limiting to spotlight the heaviest processes.',
        output: 'NPM(K)    PM(M)      WS(M)     CPU(s)      Id ProcessName\n------    -----      -----     ------      -- -----------\n    62   412.40     485.12     142.85   11240 code\n    48   284.10     312.60      96.40    8432 chrome\n    35   128.50     154.22      41.15    5120 pwsh',
        tryable: true
      },
      {
        title: 'Unwrap just the file names as plain strings',
        command: 'Get-ChildItem | Select-Object -ExpandProperty Name',
        explanation: 'Returns plain strings instead of objects with a `Name` column header.',
        output: 'Documents\nLogs\nProjects\nnotes.txt',
        tryable: true
      }
    ],
    related: ['where-object', 'sort-object', 'format-table', 'get-member'],
    tips: [
      'Avoid putting `Format-Table` before `Select-Object` or `Export-Csv`—formatting destroys the structured data objects!'
    ],
    mistakes: [
      'Using `-Property Name` when you need a plain string array for another API; use `-ExpandProperty Name` instead.'
    ]
  },
  {
    id: 'where-object',
    name: 'Where-Object',
    verb: 'Where',
    noun: 'Object',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['where', '?'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Filters objects in a pipeline based on property values and comparison conditions.',
    description: 'Where-Object acts like a SQL `WHERE` clause for any PowerShell output. It evaluates a condition for every object and passes forward only the ones that match.',
    syntax: [
      'Where-Object [-Property] <string> [-EQ | -NE | -GT | -LT | -Like | -Match] <value>',
      'Where-Object { <FilterScript using $_ or $PSItem> }'
    ],
    parameters: [
      { name: '-Property', type: 'String', required: false, pipeline: false, description: 'Property name to test in simplified syntax.' },
      { name: '-FilterScript', type: 'ScriptBlock', required: false, pipeline: false, description: 'Curly-brace condition block using `$_` to represent the current object.' }
    ],
    examples: [
      {
        title: 'Show only running services (simplified syntax)',
        command: 'Get-Service | Where-Object Status -eq Running',
        explanation: 'Clean, readable syntax without braces when checking a single property.',
        output: 'Status   Name               DisplayName\n------   ----               -----------\nRunning  AudioSrv           Windows Audio\nRunning  Dhcp               DHCP Client\nRunning  Dnscache           DNS Client\nRunning  Spooler            Print Spooler',
        tryable: true
      },
      {
        title: 'Filter with multiple conditions',
        command: 'Get-Process | Where-Object { $_.CPU -gt 30 -and $_.WorkingSet -gt 100MB }',
        explanation: 'Uses `$_` inside `{ ... }` to combine conditions with `-and` and built-in size units (`100MB`).',
        output: 'NPM(K)    PM(M)      WS(M)     CPU(s)      Id ProcessName\n------    -----      -----     ------      -- -----------\n    62   412.40     485.12     142.85   11240 code\n    48   284.10     312.60      96.40    8432 chrome',
        tryable: false
      }
    ],
    related: ['select-object', 'sort-object', 'foreach-object', 'group-object'],
    tips: [
      'Filter as early ("filter left") as possible! For example, `Get-ChildItem -Filter *.log` is much faster than `Get-ChildItem | Where-Object Extension -eq .log`.',
      'PowerShell supports readable byte suffixes natively: `KB`, `MB`, `GB`, `TB`.'
    ],
    mistakes: [
      'Using `=` instead of `-eq` for equality comparison (`=` is assignment in PowerShell!).',
      'Using `>` or `<` instead of `-gt` and `-lt` (`>` is file redirection!).'
    ]
  },
  {
    id: 'sort-object',
    name: 'Sort-Object',
    verb: 'Sort',
    noun: 'Object',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['sort'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Sorts objects in ascending or descending order by one or more properties.',
    description: 'Sort-Object orders pipeline data numerically, alphabetically, or by DateTime—properly understanding types instead of sorting `"10"` before `"2"` like plain text tools.',
    syntax: [
      'Sort-Object [[-Property] <object[]>] [-Descending] [-Unique] [-Top <int>]'
    ],
    parameters: [
      { name: '-Property', type: 'Object[]', required: false, pipeline: false, description: 'Property name(s) to sort by. Can mix ascending/descending via hashtables.' },
      { name: '-Descending', type: 'Switch', required: false, pipeline: false, description: 'Reverses order from largest/newest to smallest/oldest.' },
      { name: '-Unique', type: 'Switch', required: false, pipeline: false, description: 'Removes duplicate entries during sorting.' }
    ],
    examples: [
      {
        title: 'Sort processes by CPU usage descending',
        command: 'Get-Process | Sort-Object CPU -Descending',
        explanation: 'Brings the busiest processes straight to the top.',
        output: 'NPM(K)    PM(M)      WS(M)     CPU(s)      Id ProcessName\n------    -----      -----     ------      -- -----------\n    62   412.40     485.12     142.85   11240 code\n    48   284.10     312.60      96.40    8432 chrome\n    35   128.50     154.22      41.15    5120 pwsh',
        tryable: true
      },
      {
        title: 'Find the 5 largest files in a folder',
        command: 'Get-ChildItem -File | Sort-Object Length -Descending | Select-Object -First 5',
        explanation: 'Classic sysadmin one-liner for spotting disk hogs.',
        output: '    Directory: C:\\Users\\Learner\nName           Length\n----           ------\narchive.zip    482192\nnotes.txt         412',
        tryable: false
      }
    ],
    related: ['select-object', 'where-object', 'group-object', 'measure-object'],
    tips: [
      'In PowerShell 7+, `Sort-Object CPU -Descending -Top 3` replaces `| Select-Object -First 3` and uses less memory on huge datasets.'
    ],
    mistakes: [
      'Sorting huge streams before filtering with `Where-Object` (filter first, sort second).'
    ]
  },
  {
    id: 'foreach-object',
    name: 'ForEach-Object',
    verb: 'ForEach',
    noun: 'Object',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['foreach', '%'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Executes a script block or invokes a member once for every object coming down the pipeline.',
    description: 'ForEach-Object processes items one at a time in streaming mode—meaning it starts immediately and keeps memory usage low. Inside `{ ... }`, `$_` (or `$PSItem`) refers to the current item.',
    syntax: [
      'ForEach-Object [-Process] <scriptblock[]> [-Begin <scriptblock>] [-End <scriptblock>]',
      'ForEach-Object [-MemberName] <string> [-ArgumentList <object[]>]'
    ],
    parameters: [
      { name: '-Process', type: 'ScriptBlock[]', required: false, pipeline: false, description: 'Code block executed once per pipeline object.' },
      { name: '-Begin', type: 'ScriptBlock', required: false, pipeline: false, description: 'Setup block executed once before the first object arrives.' },
      { name: '-End', type: 'ScriptBlock', required: false, pipeline: false, description: 'Summary/cleanup block executed once after the last object.' },
      { name: '-MemberName', type: 'String', required: false, pipeline: false, description: 'Shorthand to read one property or call one method on every item.' }
    ],
    examples: [
      {
        title: 'Transform each file name into a summary line',
        command: 'Get-ChildItem | ForEach-Object { "Item: $($_.Name) ($($_.Length) bytes)" }',
        explanation: 'Uses subexpression `$()` inside double quotes to read properties of `$_`.',
        output: 'Item: Documents (0 bytes)\nItem: Logs (0 bytes)\nItem: Projects (0 bytes)\nItem: notes.txt (412 bytes)',
        tryable: true
      }
    ],
    related: ['where-object', 'foreach-parallel', 'select-object'],
    tips: [
      'Inside double-quoted strings, write `"$($_.Name)"`—without `$()`, PowerShell prints the whole object followed by literal `.Name`!'
    ],
    mistakes: [
      'Confusing the pipeline cmdlet `ForEach-Object` with the faster language keyword `foreach ($x in $list) { ... }` (they cannot both sit after a `|`).'
    ]
  },
  {
    id: 'group-object',
    name: 'Group-Object',
    verb: 'Group',
    noun: 'Object',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['group'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Buckets objects by a shared property value and counts how many belong to each group.',
    description: 'Group-Object works like SQL `GROUP BY`. It instantly summarizes datasets—such as how many services are Running vs Stopped, or how many files exist per file extension.',
    syntax: [
      'Group-Object [[-Property] <object[]>] [-NoElement] [-AsHashTable]'
    ],
    parameters: [
      { name: '-Property', type: 'Object[]', required: false, pipeline: false, description: 'Property name(s) to group by.' },
      { name: '-NoElement', type: 'Switch', required: false, pipeline: false, description: 'Omits the grouped object list to save memory when you only need counts.' },
      { name: '-AsHashTable', type: 'Switch', required: false, pipeline: false, description: 'Returns a dictionary/hashtable for instant key lookups.' }
    ],
    examples: [
      {
        title: 'Count services grouped by Status',
        command: 'Get-Service | Group-Object Status -NoElement',
        explanation: 'Gives a crisp summary of Running vs Stopped services.',
        output: 'Count Name\n----- ----\n    5 Running\n    3 Stopped',
        tryable: true
      }
    ],
    related: ['measure-object', 'sort-object', 'where-object'],
    tips: [
      'Combine with `Sort-Object Count -Descending` to rank the most common extensions, error codes, or statuses.'
    ],
    mistakes: [
      'Skipping `-NoElement` on huge groups when you only want summary counts.'
    ]
  },
  {
    id: 'measure-object',
    name: 'Measure-Object',
    verb: 'Measure',
    noun: 'Object',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['measure'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Calculates count, sum, average, minimum, maximum, or lines/words/characters.',
    description: 'Measure-Object turns raw lists into quick metrics without writing manual counters. Use it for counting files, totaling disk sizes, or counting lines in text files (`wc -l` style).',
    syntax: [
      'Measure-Object [[-Property] <string[]>] [-Sum] [-Average] [-Maximum] [-Minimum]',
      'Measure-Object [-Line] [-Word] [-Character]'
    ],
    parameters: [
      { name: '-Property', type: 'String[]', required: false, pipeline: false, description: 'Numeric property to aggregate (e.g., `Length`, `CPU`).' },
      { name: '-Sum', type: 'Switch', required: false, pipeline: false, description: 'Computes the sum total.' },
      { name: '-Average', type: 'Switch', required: false, pipeline: false, description: 'Computes the arithmetic mean.' },
      { name: '-Maximum', type: 'Switch', required: false, pipeline: false, description: 'Finds the largest value.' },
      { name: '-Line', type: 'Switch', required: false, pipeline: false, description: 'Counts lines of text input.' }
    ],
    examples: [
      {
        title: 'Count items in the current directory',
        command: 'Get-ChildItem | Measure-Object',
        explanation: 'Returns the total Count of files and folders.',
        output: 'Count             : 4\nAverage           :\nSum               :\nMaximum           :\nMinimum           :\nProperty          :',
        tryable: true
      },
      {
        title: 'Calculate total size of files',
        command: 'Get-ChildItem -File | Measure-Object -Property Length -Sum -Average',
        explanation: 'Totals byte sizes across files cleanly.',
        output: 'Count    : 1\nAverage  : 412\nSum      : 412\nMaximum  :\nMinimum  :\nProperty : Length',
        tryable: false
      }
    ],
    related: ['group-object', 'get-childitem', 'measure-command'],
    tips: [
      'To print a neat MB total: `"{0:N2} MB" -f ((Get-ChildItem -File | Measure-Object Length -Sum).Sum / 1MB)`.'
    ],
    mistakes: [
      'Expecting `Measure-Object` to compute `-Sum` automatically—you must explicitly pass `-Sum`, `-Average`, `-Minimum`, or `-Maximum`.'
    ]
  },
  {
    id: 'format-table',
    name: 'Format-Table',
    verb: 'Format',
    noun: 'Table',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['ft'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Formats output into clean, aligned terminal columns.',
    description: 'Format-Table makes terminal output easy for humans to scan. Use `-AutoSize` to tighten column widths and `-Wrap` to prevent long text from being truncated with `...`.',
    syntax: [
      'Format-Table [[-Property] <object[]>] [-AutoSize] [-Wrap] [-HideTableHeaders]'
    ],
    parameters: [
      { name: '-Property', type: 'Object[]', required: false, pipeline: false, description: 'Columns to show (accepts wildcards and calculated properties).' },
      { name: '-AutoSize', type: 'Switch', required: false, pipeline: false, description: 'Shrinks/expands columns to fit content neatly.' },
      { name: '-Wrap', type: 'Switch', required: false, pipeline: false, description: 'Wraps long values onto extra lines instead of truncating.' }
    ],
    examples: [
      {
        title: 'Display compact auto-sized table',
        command: 'Get-ChildItem | Format-Table Name, Length, Mode -AutoSize',
        explanation: 'Creates a tidy table with only the columns you want.',
        output: 'Name      Length Mode\n----      ------ ----\nDocuments        d----\nLogs             d----\nProjects         d----\nnotes.txt    412 -a---',
        tryable: true
      }
    ],
    related: ['format-list', 'select-object', 'export-csv'],
    tips: [
      'Rule of thumb: **Filter Left, Format Right.** Only put `Format-Table` as the very final command in a pipeline.'
    ],
    mistakes: [
      'Piping `Format-Table` into `Export-Csv`, `ConvertTo-Json`, or `Where-Object`—you will get internal formatting objects instead of real data!'
    ]
  },
  {
    id: 'format-list',
    name: 'Format-List',
    verb: 'Format',
    noun: 'List',
    level: 'intermediate',
    category: 'Pipeline & Objects',
    aliases: ['fl'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Displays every property of each object vertically as key: value pairs.',
    description: 'When an object has too many properties to fit across a terminal screen, Format-List stacks them vertically. Passing `*` (`Format-List *`) reveals every single property value at once.',
    syntax: [
      'Format-List [[-Property] <object[]>] [-Force]'
    ],
    parameters: [
      { name: '-Property', type: 'Object[]', required: false, pipeline: false, description: 'Property names or `*` to show all properties.' }
    ],
    examples: [
      {
        title: 'Show all properties of a service',
        command: 'Get-Service Spooler | Format-List *',
        explanation: 'Dumps every hidden field such as StartType, DependentServices, and CanStop.',
        output: 'Name                : Spooler\nDisplayName         : Print Spooler\nStatus              : Running\nStartType           : Automatic\nCanStop             : True\nServiceType         : Win32OwnProcess',
        tryable: true
      }
    ],
    related: ['format-table', 'get-member', 'select-object'],
    tips: [
      'Use `Format-List *` when troubleshooting—it shows live *values*, whereas `Get-Member` shows *types and methods*.'
    ],
    mistakes: [
      'Trying to sort or export data *after* running `Format-List`.'
    ]
  },
  {
    id: 'select-string',
    name: 'Select-String',
    verb: 'Select',
    noun: 'String',
    level: 'intermediate',
    category: 'Text & Data',
    aliases: ['sls'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Searches text and files for words or regular expressions (PowerShell’s grep).',
    description: 'Select-String scans logs, source code, or pipeline strings for exact matches or regex patterns. It returns MatchInfo objects containing the filename, line number, matching line, and surrounding context.',
    syntax: [
      'Select-String [-Pattern] <string[]> [-Path] <string[]> [-SimpleMatch] [-CaseSensitive] [-Context <int[]>] [-NotMatch]'
    ],
    parameters: [
      { name: '-Pattern', type: 'String[]', required: true, pipeline: false, description: 'Regex pattern (or plain text with `-SimpleMatch`).' },
      { name: '-Path', type: 'String[]', required: false, pipeline: true, description: 'Files to search (supports wildcards like `Logs\\*.log`).' },
      { name: '-Context', type: 'Int32[]', required: false, pipeline: false, description: 'Shows N lines before and after each match (e.g., `-Context 2,3`).' },
      { name: '-SimpleMatch', type: 'Switch', required: false, pipeline: false, description: 'Disables regex so dots/brackets are matched literally.' },
      { name: '-CaseSensitive', type: 'Switch', required: false, pipeline: false, description: 'Makes search case-sensitive (default is case-insensitive).' }
    ],
    examples: [
      {
        title: 'Search for errors inside a log file',
        command: 'Select-String -Path Logs\\app.log -Pattern "ERROR|WARN"',
        explanation: 'Finds either ERROR or WARN with exact line numbers.',
        output: 'Logs\\app.log:2:[WARN] Cache miss for /api/summary\nLogs\\app.log:3:[ERROR] Connection timeout to replica-02',
        tryable: true
      }
    ],
    related: ['get-content', 'where-object', 'get-winevent'],
    tips: [
      'Search an entire project folder with `Get-ChildItem -Filter *.ps1 -Recurse | Select-String "TODO"`.',
      'Use `-SimpleMatch` when searching for IP addresses or URLs containing `.` dots.'
    ],
    mistakes: [
      'Forgetting that `-Pattern` uses Regex by default, so `.` matches *any* character unless escaped or paired with `-SimpleMatch`.'
    ]
  },
  {
    id: 'import-csv',
    name: 'Import-Csv',
    verb: 'Import',
    noun: 'Csv',
    level: 'intermediate',
    category: 'Text & Data',
    aliases: ['ipcsv'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Reads a CSV file and turns every row into a structured PowerShell object.',
    description: 'Import-Csv transforms spreadsheets exported as CSV into objects whose properties match the column headers. That lets you immediately filter, sort, group, and automate tasks row by row.',
    syntax: [
      'Import-Csv [-Path] <string[]> [-Delimiter <char>] [-Header <string[]>] [-Encoding <Encoding>]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Path to the CSV file.' },
      { name: '-Delimiter', type: 'Char', required: false, pipeline: false, description: 'Custom separator like `;` or `` `t `` for TSV files.' },
      { name: '-Header', type: 'String[]', required: false, pipeline: false, description: 'Supplies column names if the CSV file has no header row.' }
    ],
    examples: [
      {
        title: 'Load users from a CSV file',
        command: 'Import-Csv Documents\\users.csv',
        explanation: 'Converts every CSV row into a PSCustomObject with Name, Role, and Status properties.',
        output: 'Name      Role      Status\n----      ----      ------\nAarav     Admin     Active\nMaya      Developer Active\nSam       Analyst   Inactive',
        tryable: true
      }
    ],
    related: ['export-csv', 'convertfrom-json', 'where-object'],
    tips: [
      'Remember every CSV value imports as a String! Cast numbers with `[int]$_.Age` before doing math or numeric sorting.'
    ],
    mistakes: [
      'Forgetting to cast numeric columns (so `"10"` sorts before `"2"`).'
    ]
  },
  {
    id: 'export-csv',
    name: 'Export-Csv',
    verb: 'Export',
    noun: 'Csv',
    level: 'intermediate',
    category: 'Text & Data',
    aliases: ['epcsv'],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Saves pipeline objects into a clean CSV spreadsheet file.',
    description: 'Export-Csv lets you generate instant reports for Excel, Google Sheets, or teammates from any PowerShell command output.',
    syntax: [
      'Export-Csv [-Path] <string> [-NoTypeInformation] [-Append] [-Delimiter <char>] [-Encoding <Encoding>]'
    ],
    parameters: [
      { name: '-Path', type: 'String', required: true, pipeline: false, description: 'Destination CSV file path.' },
      { name: '-NoTypeInformation', type: 'Switch', required: false, pipeline: false, description: 'Omits the `#TYPE` comment line (default in PowerShell 7+, needed in 5.1).' },
      { name: '-Append', type: 'Switch', required: false, pipeline: false, description: 'Adds new rows to an existing CSV file.' }
    ],
    examples: [
      {
        title: 'Export top processes to a report',
        command: 'Get-Process | Select-Object Name, Id, CPU | Export-Csv report.csv -NoTypeInformation',
        explanation: 'Writes a spreadsheet-ready CSV containing clean Name, Id, and CPU columns.',
        output: '(Saved report.csv cleanly.)',
        tryable: false
      }
    ],
    related: ['import-csv', 'select-object', 'convertto-json'],
    tips: [
      'Always use `Select-Object` right before `Export-Csv` to keep only the columns stakeholders need.'
    ],
    mistakes: [
      'Piping `Format-Table` into `Export-Csv` (produces garbage column hashes).'
    ]
  },
  {
    id: 'convertto-json',
    name: 'ConvertTo-Json',
    verb: 'ConvertTo',
    noun: 'Json',
    level: 'intermediate',
    category: 'Text & Data',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Serializes PowerShell objects and hashtables into formatted JSON text.',
    description: 'ConvertTo-Json is vital when sending payloads to REST APIs, creating config files, or sharing structured data with Node.js/Python apps.',
    syntax: [
      'ConvertTo-Json [-InputObject] <object> [-Depth <int>] [-Compress]'
    ],
    parameters: [
      { name: '-Depth', type: 'Int32', required: false, pipeline: false, description: 'Maximum nesting depth to serialize (default is only `2`!).' },
      { name: '-Compress', type: 'Switch', required: false, pipeline: false, description: 'Removes whitespace and newlines for compact API request bodies.' }
    ],
    examples: [
      {
        title: 'Convert a hashtable into JSON',
        command: '@{ user = "Maya"; level = "Intermediate"; active = $true } | ConvertTo-Json',
        explanation: 'Creates clean indented JSON ready to save or POST to an API.',
        output: '{\n  "user": "Maya",\n  "level": "Intermediate",\n  "active": true\n}',
        tryable: true
      }
    ],
    related: ['convertfrom-json', 'invoke-restmethod', 'export-csv'],
    tips: [
      'Always specify `-Depth 10` (or higher as needed) when serializing nested objects—otherwise deep data silently turns into a type name string!'
    ],
    mistakes: [
      'Relying on the default `-Depth 2`, which silently flattens nested JSON structures.'
    ]
  },
  {
    id: 'convertfrom-json',
    name: 'ConvertFrom-Json',
    verb: 'ConvertFrom',
    noun: 'Json',
    level: 'intermediate',
    category: 'Text & Data',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Parses a JSON string into native PowerShell objects or hashtables.',
    description: 'ConvertFrom-Json turns raw JSON configs or API responses into navigable objects so you can read fields with clean dot notation (`$config.server.port`).',
    syntax: [
      'ConvertFrom-Json [-InputObject] <string> [-AsHashtable] [-Depth <int>]'
    ],
    parameters: [
      { name: '-InputObject', type: 'String', required: true, pipeline: true, description: 'Valid JSON text string to parse.' },
      { name: '-AsHashtable', type: 'Switch', required: false, pipeline: false, description: 'PowerShell 7+: converts objects into mutable hashtables.' }
    ],
    examples: [
      {
        title: 'Parse a JSON file into objects',
        command: 'Get-Content Documents\\config.json -Raw | ConvertFrom-Json',
        explanation: 'Uses `-Raw` so the entire JSON file is passed as one string.',
        output: 'app         version env\n---         ------- ---\npwsh-lab    1.0.0   production',
        tryable: true
      }
    ],
    related: ['convertto-json', 'get-content', 'invoke-restmethod'],
    tips: [
      'Use `-AsHashtable` in PowerShell 7+ when JSON keys differ only by case or contain empty key names.'
    ],
    mistakes: [
      'Forgetting `-Raw` on `Get-Content` in older scripts—passing line arrays instead of one valid JSON document.'
    ]
  },
  {
    id: 'get-process',
    name: 'Get-Process',
    verb: 'Get',
    noun: 'Process',
    level: 'intermediate',
    category: 'System & Processes',
    aliases: ['gps', 'ps'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Lists running processes along with CPU time, memory usage, and Process ID (PID).',
    description: 'Get-Process is PowerShell’s live Task Manager. It works cross-platform on Windows, Linux, and macOS in PowerShell 7+, letting you spot resource spikes and inspect executable paths.',
    syntax: [
      'Get-Process [[-Name] <string[]>] [-Id <int[]>] [-FileVersionInfo]'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: false, pipeline: true, description: 'Process name(s) without `.exe`, supporting wildcards.' },
      { name: '-Id', type: 'Int32[]', required: false, pipeline: false, description: 'Specific Process ID (PID).' }
    ],
    examples: [
      {
        title: 'List running processes',
        command: 'Get-Process',
        explanation: 'Displays memory, CPU seconds, PID, and process name.',
        output: 'NPM(K)    PM(M)      WS(M)     CPU(s)      Id ProcessName\n------    -----      -----     ------      -- -----------\n    62   412.40     485.12     142.85   11240 code\n    48   284.10     312.60      96.40    8432 chrome\n    35   128.50     154.22      41.15    5120 pwsh\n    18    42.10      56.40      12.30    3920 node',
        tryable: true
      }
    ],
    related: ['stop-process', 'sort-object', 'select-object', 'get-service'],
    tips: [
      'Do not add `.exe` when filtering by `-Name` (write `Get-Process chrome`, not `chrome.exe`).'
    ],
    mistakes: [
      'Including `.exe` in `-Name`—causes a "Cannot find a process" error.'
    ]
  },
  {
    id: 'stop-process',
    name: 'Stop-Process',
    verb: 'Stop',
    noun: 'Process',
    level: 'intermediate',
    category: 'System & Processes',
    aliases: ['spps', 'kill'],
    version: '5.1 & 7+',
    safety: 'destructive',
    requiresAdmin: false,
    synopsis: 'Terminates one or more running processes by name or Process ID.',
    description: 'Stop-Process force-closes hung apps or background processes. Stopping a process does NOT prompt the app to save unsaved work, so double-check the target with `Get-Process` or `-WhatIf` first.',
    syntax: [
      'Stop-Process [-Id] <int[]> [-Force] [-WhatIf] [-Confirm]',
      'Stop-Process -Name <string[]> [-Force] [-WhatIf]'
    ],
    parameters: [
      { name: '-Id', type: 'Int32[]', required: false, pipeline: true, description: 'Exact PID of the process to terminate (safest method).' },
      { name: '-Name', type: 'String[]', required: false, pipeline: false, description: 'Terminates ALL processes matching this name.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Stops processes without confirmation prompts.' },
      { name: '-WhatIf', type: 'Switch', required: false, pipeline: false, description: 'Previews which processes would be killed.' }
    ],
    examples: [
      {
        title: 'Preview stopping a process safely',
        command: 'Stop-Process -Name notepad -WhatIf',
        explanation: 'Verifies matching process IDs before terminating anything.',
        output: 'What if: Performing the operation "Stop-Process" on target "notepad (6842)".',
        tryable: false
      }
    ],
    related: ['get-process', 'restart-service'],
    tips: [
      'Prefer targeting by `-Id` over `-Name` so you do not accidentally kill multiple unrelated instances.'
    ],
    mistakes: [
      'Killing a parent host process (like `pwsh` or `explorer`) without realizing your terminal or desktop will close.'
    ],
    safetyNote: 'Terminates running apps immediately without saving unsaved work. Stopping system processes may require Administrator privileges.'
  },
  {
    id: 'get-service',
    name: 'Get-Service',
    verb: 'Get',
    noun: 'Service',
    level: 'intermediate',
    category: 'Services & System',
    aliases: ['gsv'],
    version: '5.1 & 7+ (Windows)',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Gets the status of Windows services (Running, Stopped, Paused) locally or by name.',
    description: 'Get-Service inspects background Windows services such as Print Spooler, DHCP Client, DNS Client, and databases. Pipe it to `Where-Object`, `Start-Service`, or `Restart-Service` for automation.',
    syntax: [
      'Get-Service [[-Name] <string[]>] [-DisplayName <string[]>] [-DependentServices]'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: false, pipeline: true, description: 'Service short name (supports wildcards).' },
      { name: '-DisplayName', type: 'String[]', required: false, pipeline: false, description: 'Friendly service label shown in Services.msc.' },
      { name: '-DependentServices', type: 'Switch', required: false, pipeline: false, description: 'Lists services that depend on this service.' }
    ],
    examples: [
      {
        title: 'List all services and their current state',
        command: 'Get-Service',
        explanation: 'Shows Status, short Name, and friendly DisplayName.',
        output: 'Status   Name               DisplayName\n------   ----               -----------\nRunning  AudioSrv           Windows Audio\nStopped  BITS               Background Intelligent Transfer\nRunning  Dhcp               DHCP Client\nRunning  Dnscache           DNS Client\nRunning  Spooler            Print Spooler',
        tryable: true
      }
    ],
    related: ['restart-service', 'where-object', 'group-object'],
    tips: [
      'Always use the short `Name` column (e.g., `Spooler`) in scripts—it is consistent across languages and regions.'
    ],
    mistakes: [
      'Expecting `Get-Service` on Linux or macOS (use `systemctl` on Linux or `launchctl` on macOS).'
    ]
  },
  {
    id: 'restart-service',
    name: 'Restart-Service',
    verb: 'Restart',
    noun: 'Service',
    level: 'intermediate',
    category: 'Services & System',
    aliases: [],
    version: '5.1 & 7+ (Windows)',
    safety: 'caution',
    requiresAdmin: true,
    synopsis: 'Stops and immediately restarts a Windows service (and optionally dependent services).',
    description: 'Restart-Service bounces background services cleanly after configuration changes. Modifying system services requires an elevated Administrator PowerShell session.',
    syntax: [
      'Restart-Service [-Name] <string[]> [-Force] [-PassThru] [-WhatIf]'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: true, pipeline: true, description: 'Short name of the service to restart.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Also stops and restarts dependent services.' },
      { name: '-PassThru', type: 'Switch', required: false, pipeline: false, description: 'Returns the service object showing its updated Running status.' }
    ],
    examples: [
      {
        title: 'Restart the Print Spooler safely',
        command: 'Restart-Service -Name Spooler -PassThru -WhatIf',
        explanation: 'Tests the restart action without disrupting active jobs.',
        output: 'What if: Performing the operation "Restart-Service" on target "Print Spooler (Spooler)".',
        tryable: false
      }
    ],
    related: ['get-service', 'stop-process'],
    tips: [
      'Always check `Get-Service -Name <svc> -DependentServices` before adding `-Force`.'
    ],
    mistakes: [
      'Running without Administrator privileges and hitting an "Access is denied" error.'
    ],
    safetyNote: 'Requires Administrator privileges. Restarting critical production services causes brief downtime.'
  }
];
