'use strict';

module.exports = [
  {
    id: 'get-help',
    name: 'Get-Help',
    verb: 'Get',
    noun: 'Help',
    level: 'beginner',
    category: 'Help & Discovery',
    aliases: ['help', 'man'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Displays detailed documentation, syntax, parameters, and examples for any PowerShell command.',
    description: 'Get-Help is the single most important cmdlet to memorize first. Instead of memorizing hundreds of flags, you can ask PowerShell directly how a command works, what parameters it accepts, and see ready-to-run examples.',
    syntax: [
      'Get-Help [-Name] <string> [-Detailed | -Full | -Examples | -Online]',
      'Get-Help -Parameter <string>'
    ],
    parameters: [
      { name: '-Name', type: 'String', required: true, pipeline: false, description: 'Name of the cmdlet, topic, or wildcard pattern to look up.' },
      { name: '-Examples', type: 'Switch', required: false, pipeline: false, description: 'Shows only the name, synopsis, and real usage examples.' },
      { name: '-Full', type: 'Switch', required: false, pipeline: false, description: 'Displays complete documentation including parameter metadata and notes.' },
      { name: '-Parameter', type: 'String', required: false, pipeline: false, description: 'Shows help for one specific parameter (supports wildcards).' },
      { name: '-Online', type: 'Switch', required: false, pipeline: false, description: 'Opens the latest Microsoft Learn documentation in your browser.' }
    ],
    examples: [
      {
        title: 'View practical examples for a command',
        command: 'Get-Help Get-ChildItem -Examples',
        explanation: 'Skips the dry syntax block and jumps straight to copy-ready examples.',
        output: 'NAME\n    Get-ChildItem\n\nSYNOPSIS\n    Gets the items and child items in one or more specified locations.\n\n    ------ Example 1: Get child items in the current directory ------\n    Get-ChildItem\n    ------ Example 2: Get items recursively ------\n    Get-ChildItem -Recurse -Filter *.log',
        tryable: true
      },
      {
        title: 'Check how a single parameter works',
        command: 'Get-Help Get-Service -Parameter Name',
        explanation: 'Shows accepted types, wildcard support, and whether pipeline input is allowed.',
        output: '-Name <System.String[]>\n    Specifies the service names of services to be retrieved.\n\n    Required?                    false\n    Accept pipeline input?       true (ByPropertyName, ByValue)\n    Accept wildcard characters?  true',
        tryable: false
      }
    ],
    related: ['get-command', 'get-alias', 'get-member'],
    tips: [
      'Use `help Get-Process` (a wrapper function) to display output one page at a time.',
      'Run `Update-Help` periodically to download the latest local help files from Microsoft.',
      'Search conceptual guides with `Get-Help about_*` (for example `about_Pipelines`).'
    ],
    mistakes: [
      'Forgetting `-Examples` or `-Full` and assuming PowerShell has no examples for the command.',
      'Running `Update-Help` without Administrator rights on Windows PowerShell 5.1 (use `-Scope CurrentUser` in PowerShell 7+).'
    ]
  },
  {
    id: 'get-command',
    name: 'Get-Command',
    verb: 'Get',
    noun: 'Command',
    level: 'beginner',
    category: 'Help & Discovery',
    aliases: ['gcm'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Finds cmdlets, functions, aliases, and executable programs available in your session.',
    description: 'When you know *what* you want to do (like working with services or JSON) but forget the exact command name, Get-Command discovers matching commands by Verb, Noun, wildcard pattern, or Module.',
    syntax: [
      'Get-Command [[-Name] <string[]>] [-Verb <string[]>] [-Noun <string[]>] [-Module <string[]>]',
      'Get-Command -ParameterName <string[]>'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: false, pipeline: true, description: 'Command name or wildcard pattern such as `*Service*`.' },
      { name: '-Verb', type: 'String[]', required: false, pipeline: false, description: 'Filters commands by approved verb (e.g., Get, Set, New, Remove).' },
      { name: '-Noun', type: 'String[]', required: false, pipeline: false, description: 'Filters commands by target noun (e.g., Process, Item, NetIPAddress).' },
      { name: '-Module', type: 'String[]', required: false, pipeline: false, description: 'Lists commands exported by a specific module.' },
      { name: '-CommandType', type: 'CommandTypes', required: false, pipeline: false, description: 'Limits results to Cmdlet, Function, Alias, or Application.' }
    ],
    examples: [
      {
        title: 'Discover all commands related to Services',
        command: 'Get-Command -Noun Service',
        explanation: 'Lists every command that acts on Windows/system services.',
        output: 'CommandType     Name                   Version    Source\n-----------     ----                   -------    ------\nCmdlet          Get-Service            7.0.0.0    Microsoft.PowerShell.Management\nCmdlet          New-Service            7.0.0.0    Microsoft.PowerShell.Management\nCmdlet          Restart-Service        7.0.0.0    Microsoft.PowerShell.Management\nCmdlet          Start-Service          7.0.0.0    Microsoft.PowerShell.Management\nCmdlet          Stop-Service           7.0.0.0    Microsoft.PowerShell.Management',
        tryable: true
      },
      {
        title: 'Find commands by wildcard pattern',
        command: 'Get-Command *Json*',
        explanation: 'Quickly discovers ConvertFrom-Json, ConvertTo-Json, and Test-Json.',
        output: 'CommandType     Name                 Version    Source\n-----------     ----                 -------    ------\nCmdlet          ConvertFrom-Json     7.0.0.0    Microsoft.PowerShell.Utility\nCmdlet          ConvertTo-Json       7.0.0.0    Microsoft.PowerShell.Utility\nCmdlet          Test-Json            7.0.0.0    Microsoft.PowerShell.Utility',
        tryable: true
      }
    ],
    related: ['get-help', 'get-alias', 'get-member'],
    tips: [
      'PowerShell uses a strict `Verb-Noun` naming convention. Combine `-Verb` and `-Noun` to guess commands effortlessly.',
      'Use `Get-Command -Syntax Get-Process` to print just the compact syntax diagram.'
    ],
    mistakes: [
      'Passing a plural noun like `-Noun Services` instead of singular `-Noun Service` (PowerShell cmdlet nouns are always singular).'
    ]
  },
  {
    id: 'get-alias',
    name: 'Get-Alias',
    verb: 'Get',
    noun: 'Alias',
    level: 'beginner',
    category: 'Help & Discovery',
    aliases: ['gal'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Shows the shortcut aliases mapped to full PowerShell cmdlet names.',
    description: 'Many familiar CMD and Linux commands like `ls`, `dir`, `cd`, `cat`, and `ps` are actually aliases pointing to full PowerShell cmdlets. Get-Alias lets you translate aliases to real commands and vice versa.',
    syntax: [
      'Get-Alias [[-Name] <string[]>]',
      'Get-Alias -Definition <string[]>'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: false, pipeline: true, description: 'Alias name to resolve (e.g., `ls`, `gci`, `cd`).' },
      { name: '-Definition', type: 'String[]', required: false, pipeline: false, description: 'Real cmdlet name to find all aliases pointing to it.' }
    ],
    examples: [
      {
        title: 'Find which cmdlet an alias runs',
        command: 'Get-Alias ls',
        explanation: 'Reveals that `ls` is just a shortcut for Get-ChildItem.',
        output: 'CommandType     Name                        Version    Source\n-----------     ----                        -------    ------\nAlias           ls -> Get-ChildItem',
        tryable: true
      },
      {
        title: 'Find every alias for a cmdlet',
        command: 'Get-Alias -Definition Get-ChildItem',
        explanation: 'Shows all shortcuts mapped to Get-ChildItem.',
        output: 'CommandType     Name                        Version    Source\n-----------     ----                        -------    ------\nAlias           dir -> Get-ChildItem\nAlias           gci -> Get-ChildItem\nAlias           ls -> Get-ChildItem',
        tryable: true
      }
    ],
    related: ['get-command', 'get-help'],
    tips: [
      'Aliases are great for fast interactive typing, but always use full cmdlet names inside saved `.ps1` scripts so teammates can read them easily.',
      'On Linux/macOS in PowerShell 7+, aliases like `ls` and `rm` are omitted so native `/bin/ls` and `/bin/rm` work normally.'
    ],
    mistakes: [
      'Expecting Linux flags like `ls -la` or `rm -rf` to work on PowerShell aliases—aliases still run PowerShell cmdlets and expect PowerShell parameters.'
    ]
  },
  {
    id: 'get-location',
    name: 'Get-Location',
    verb: 'Get',
    noun: 'Location',
    level: 'beginner',
    category: 'Navigation',
    aliases: ['gl', 'pwd'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Displays the current working directory (or PowerShell provider path).',
    description: 'Get-Location tells you exactly where you are inside the filesystem—or even inside the Windows Registry (`HKLM:`), Environment (`Env:`), or Certificate (`Cert:`) drives.',
    syntax: [
      'Get-Location [-Stack] [-PSProvider <string[]>] [-PSDrive <string[]>]'
    ],
    parameters: [
      { name: '-Stack', type: 'Switch', required: false, pipeline: false, description: 'Displays the directory history stack used by Push-Location and Pop-Location.' },
      { name: '-PSDrive', type: 'String[]', required: false, pipeline: false, description: 'Gets the current location within a specific PowerShell drive.' }
    ],
    examples: [
      {
        title: 'Print the current working folder',
        command: 'Get-Location',
        explanation: 'Returns a PathInfo object representing the active folder.',
        output: 'Path\n----\nC:\\Users\\Learner',
        tryable: true
      },
      {
        title: 'Use the path string inside a command',
        command: '(Get-Location).Path',
        explanation: 'Extracts the plain string value rather than the formatted PathInfo object.',
        output: 'C:\\Users\\Learner',
        tryable: false
      }
    ],
    related: ['set-location', 'get-childitem', 'test-path'],
    tips: [
      'In scripts, prefer `$PSScriptRoot` to locate files next to your script instead of relying on the caller’s current directory.'
    ],
    mistakes: [
      'Assuming `Get-Location` returns a plain string; it returns a `PathInfo` object whose `.Path` property holds the string.'
    ]
  },
  {
    id: 'set-location',
    name: 'Set-Location',
    verb: 'Set',
    noun: 'Location',
    level: 'beginner',
    category: 'Navigation',
    aliases: ['sl', 'cd', 'chdir'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Changes your current working directory or switches to another PowerShell drive.',
    description: 'Set-Location moves your terminal prompt into another folder, parent directory (`..`), home directory (`~`), or special PSDrive like `Env:` or `HKCU:`.',
    syntax: [
      'Set-Location [[-Path] <string>] [-PassThru]',
      'Set-Location -LiteralPath <string>'
    ],
    parameters: [
      { name: '-Path', type: 'String', required: false, pipeline: true, description: 'Target folder path, relative path (`..`), or `~` for your home directory.' },
      { name: '-LiteralPath', type: 'String', required: false, pipeline: true, description: 'Uses the exact path without treating brackets `[` `]` as wildcards.' },
      { name: '-PassThru', type: 'Switch', required: false, pipeline: false, description: 'Outputs the new location object after moving into it.' }
    ],
    examples: [
      {
        title: 'Move into a subfolder',
        command: 'Set-Location Documents',
        explanation: 'Changes directory to the Documents folder inside your current location.',
        output: 'PS C:\\Users\\Learner\\Documents>',
        tryable: true
      },
      {
        title: 'Jump back one directory',
        command: 'Set-Location ..',
        explanation: 'Moves up to the parent folder.',
        output: 'PS C:\\Users\\Learner>',
        tryable: true
      }
    ],
    related: ['get-location', 'get-childitem', 'test-path'],
    tips: [
      'Wrap paths containing spaces in quotes: `Set-Location "C:\\Program Files"`.',
      'Use `Push-Location` and `Pop-Location` when you want to hop somewhere temporarily and return later.',
      'In PowerShell 7+, `Set-Location -` toggles back to your previous directory.'
    ],
    mistakes: [
      'Forgetting quotes around folder names that contain spaces.',
      'Using `-Path` on folders containing square brackets like `[2026]`; use `-LiteralPath` instead.'
    ]
  },
  {
    id: 'get-childitem',
    name: 'Get-ChildItem',
    verb: 'Get',
    noun: 'ChildItem',
    level: 'beginner',
    category: 'Files & Folders',
    aliases: ['gci', 'ls', 'dir'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Lists files, folders, and child items inside directories or PowerShell drives.',
    description: 'Get-ChildItem is the PowerShell powerhouse for browsing directories. Unlike plain text `dir` or `ls`, every returned item is a rich .NET object (`FileInfo` or `DirectoryInfo`) with properties like Length, LastWriteTime, Extension, and FullName.',
    syntax: [
      'Get-ChildItem [[-Path] <string[]>] [[-Filter] <string>] [-Recurse] [-File | -Directory] [-Force] [-Depth <uint>]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: false, pipeline: true, description: 'Directory or path to inspect. Defaults to current directory.' },
      { name: '-Filter', type: 'String', required: false, pipeline: false, description: 'Fast filesystem-level filter such as `*.ps1` or `*.log`.' },
      { name: '-Recurse', type: 'Switch', required: false, pipeline: false, description: 'Searches inside all nested subdirectories.' },
      { name: '-File', type: 'Switch', required: false, pipeline: false, description: 'Returns only files (excludes folders).' },
      { name: '-Directory', type: 'Switch', required: false, pipeline: false, description: 'Returns only folders (excludes files).' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Includes hidden and system items.' },
      { name: '-Depth', type: 'UInt32', required: false, pipeline: false, description: 'Limits recursion depth (great for avoiding giant folder trees).' }
    ],
    examples: [
      {
        title: 'List items in the current folder',
        command: 'Get-ChildItem',
        explanation: 'Displays folders and files with mode, last write time, size, and name.',
        output: '    Directory: C:\\Users\\Learner\n\nMode                 LastWriteTime         Length Name\n----                 -------------         ------ ----\nd----           12/26/2026  10:15 AM                Documents\nd----           12/26/2026  09:40 AM                Logs\nd----           12/26/2026  11:02 AM                Projects\n-a---           12/26/2026  08:20 AM            412 notes.txt',
        tryable: true
      },
      {
        title: 'Find all PowerShell scripts recursively',
        command: 'Get-ChildItem -Filter *.ps1 -Recurse',
        explanation: 'Searches current and child directories efficiently using `-Filter`.',
        output: '    Directory: C:\\Users\\Learner\\Projects\n\nMode                 LastWriteTime         Length Name\n----                 -------------         ------ ----\n-a---           12/25/2026  04:12 PM           1240 backup.ps1\n-a---           12/26/2026  09:05 AM            680 hello.ps1',
        tryable: true
      }
    ],
    related: ['set-location', 'new-item', 'where-object', 'select-object'],
    tips: [
      'Always prefer `-Filter *.log` over `-Include *.log` when possible—`-Filter` runs at the OS provider level and is dramatically faster.',
      'Combine with `-File` or `-Directory` instead of checking `PSIsContainer` manually.'
    ],
    mistakes: [
      'Using `-Include` without `-Recurse` or a trailing `\\*` wildcard (it silently returns nothing).',
      'Piping huge `-Recurse` results directly to `Remove-Item` without checking with `-WhatIf` first.'
    ]
  },
  {
    id: 'new-item',
    name: 'New-Item',
    verb: 'New',
    noun: 'Item',
    level: 'beginner',
    category: 'Files & Folders',
    aliases: ['ni', 'md'],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Creates new files, directories, symbolic links, or registry keys.',
    description: 'New-Item is the unified command for creating items across PowerShell providers. You specify what kind of item to create using `-ItemType` (such as `File` or `Directory`).',
    syntax: [
      'New-Item [-Path] <string[]> -ItemType <string> [-Value <object>] [-Force] [-WhatIf]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Full or relative path of the new item to create.' },
      { name: '-ItemType', type: 'String', required: false, pipeline: false, description: 'Kind of item: `File`, `Directory`, `SymbolicLink`, etc.' },
      { name: '-Value', type: 'Object', required: false, pipeline: true, description: 'Initial content to write into a newly created file.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Creates missing parent folders automatically and overwrites existing files.' }
    ],
    examples: [
      {
        title: 'Create a new folder',
        command: 'New-Item -Path "Practice" -ItemType Directory',
        explanation: 'Creates a directory named Practice in the current location.',
        output: '    Directory: C:\\Users\\Learner\n\nMode                 LastWriteTime         Length Name\n----                 -------------         ------ ----\nd----           12/26/2026  11:25 AM                Practice',
        tryable: true
      },
      {
        title: 'Create a file with initial text',
        command: 'New-Item -Path "hello.txt" -ItemType File -Value "Hello PowerShell!"',
        explanation: 'Creates `hello.txt` and populates it in a single command.',
        output: '    Directory: C:\\Users\\Learner\n\nMode                 LastWriteTime         Length Name\n----                 -------------         ------ ----\n-a---           12/26/2026  11:25 AM             17 hello.txt',
        tryable: true
      }
    ],
    related: ['get-childitem', 'set-content', 'copy-item', 'remove-item'],
    tips: [
      'Use `-Force` when creating nested file paths like `a\\b\\c\\file.txt` so missing parent folders are built automatically.'
    ],
    mistakes: [
      'Using `-Force` on an existing file without realizing it truncates and overwrites that file!'
    ],
    safetyNote: 'Passing `-Force` to an existing file overwrites its contents with empty or new `-Value` data.'
  },
  {
    id: 'copy-item',
    name: 'Copy-Item',
    verb: 'Copy',
    noun: 'Item',
    level: 'beginner',
    category: 'Files & Folders',
    aliases: ['cpi', 'cp', 'copy'],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Copies files, directories, and their contents from one location to another.',
    description: 'Copy-Item duplicates files or entire directory trees. It supports wildcards, recursion, and `-PassThru` to inspect copied objects immediately.',
    syntax: [
      'Copy-Item [-Path] <string[]> [-Destination] <string> [-Recurse] [-Force] [-PassThru] [-WhatIf]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Source file or folder path (supports wildcards).' },
      { name: '-Destination', type: 'String', required: true, pipeline: false, description: 'Destination path or new file name.' },
      { name: '-Recurse', type: 'Switch', required: false, pipeline: false, description: 'Copies subfolders and all contained files.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Overwrites read-only or hidden destination files.' },
      { name: '-WhatIf', type: 'Switch', required: false, pipeline: false, description: 'Previews what would be copied without making changes.' }
    ],
    examples: [
      {
        title: 'Duplicate a file with a backup name',
        command: 'Copy-Item notes.txt -Destination notes.bak.txt',
        explanation: 'Creates an exact backup copy in the same directory.',
        output: '(No output on success; add -PassThru to display the copied item.)',
        tryable: true
      },
      {
        title: 'Copy an entire folder tree',
        command: 'Copy-Item Projects -Destination ProjectsBackup -Recurse',
        explanation: 'Copies Projects and every nested file and subfolder.',
        output: '(Copied folder tree silently. Use -Verbose to print every file.)',
        tryable: false
      }
    ],
    related: ['move-item', 'rename-item', 'remove-item', 'new-item'],
    tips: [
      'Add `-WhatIf` first when copying with wildcards so you are 100% sure which files match.',
      'Add `-Verbose` to see each file as it is copied.'
    ],
    mistakes: [
      'Forgetting `-Recurse` when copying a folder—only the empty top-level directory gets copied.'
    ]
  },
  {
    id: 'move-item',
    name: 'Move-Item',
    verb: 'Move',
    noun: 'Item',
    level: 'beginner',
    category: 'Files & Folders',
    aliases: ['mi', 'mv', 'move'],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Moves files or directories from one path to another (and can rename during the move).',
    description: 'Move-Item relocates files, folders, or registry keys. Unlike Copy-Item, the source item is removed from its original location after being placed at the destination.',
    syntax: [
      'Move-Item [-Path] <string[]> [-Destination] <string> [-Force] [-PassThru] [-WhatIf]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Item or wildcard pattern to move.' },
      { name: '-Destination', type: 'String', required: true, pipeline: false, description: 'Target folder or new full file path.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Allows overwriting an existing file at the destination.' },
      { name: '-WhatIf', type: 'Switch', required: false, pipeline: false, description: 'Simulates the move without altering disk files.' }
    ],
    examples: [
      {
        title: 'Move a file into Logs folder',
        command: 'Move-Item notes.txt -Destination Logs\\notes.txt',
        explanation: 'Moves notes.txt into the Logs subdirectory.',
        output: '(Moved silently. Add -PassThru to return the moved object.)',
        tryable: false
      },
      {
        title: 'Preview moving all log files',
        command: 'Move-Item *.log -Destination Logs -WhatIf',
        explanation: 'Safely shows every move PowerShell would perform.',
        output: 'What if: Performing the operation "Move File" on target "Item: C:\\Users\\Learner\\app.log Destination: C:\\Users\\Learner\\Logs\\app.log".',
        tryable: false
      }
    ],
    related: ['copy-item', 'rename-item', 'remove-item', 'test-path'],
    tips: [
      'Make sure the destination folder exists first using `Test-Path` or `New-Item`, otherwise a single file may be renamed instead of placed inside a folder.'
    ],
    mistakes: [
      'Using `Move-Item *.txt MissingFolder` expecting it to create `MissingFolder`—it will throw an error if multiple files match.'
    ]
  },
  {
    id: 'rename-item',
    name: 'Rename-Item',
    verb: 'Rename',
    noun: 'Item',
    level: 'beginner',
    category: 'Files & Folders',
    aliases: ['rni', 'ren'],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Renames an existing file, folder, or provider item in place.',
    description: 'Rename-Item changes only the name of an item without moving it to another directory. Combined with the pipeline, it lets you bulk-rename hundreds of files cleanly.',
    syntax: [
      'Rename-Item [-Path] <string> [-NewName] <string> [-PassThru] [-WhatIf]'
    ],
    parameters: [
      { name: '-Path', type: 'String', required: true, pipeline: true, description: 'Path to the existing item to rename.' },
      { name: '-NewName', type: 'String', required: true, pipeline: false, description: 'Only the new filename (do not include a folder path).' },
      { name: '-PassThru', type: 'Switch', required: false, pipeline: false, description: 'Returns the renamed item object.' }
    ],
    examples: [
      {
        title: 'Rename a single file',
        command: 'Rename-Item -Path notes.txt -NewName study-notes.txt',
        explanation: 'Updates the filename in the same folder.',
        output: '(Renamed silently. Use Get-ChildItem to confirm.)',
        tryable: false
      },
      {
        title: 'Bulk rename extensions safely',
        command: 'Get-ChildItem *.txt | Rename-Item -NewName { $_.Name -replace "\\.txt$", ".md" } -WhatIf',
        explanation: 'Uses a script block to preview converting `.txt` names to `.md`.',
        output: 'What if: Performing the operation "Rename File" on target "Item: C:\\Users\\Learner\\notes.txt Destination: C:\\Users\\Learner\\notes.md".',
        tryable: false
      }
    ],
    related: ['move-item', 'copy-item', 'get-childitem'],
    tips: [
      'Always test bulk renames with `-WhatIf` before removing the flag.'
    ],
    mistakes: [
      'Putting a full path in `-NewName` (use `Move-Item` if you want to move and rename at the same time).'
    ]
  },
  {
    id: 'remove-item',
    name: 'Remove-Item',
    verb: 'Remove',
    noun: 'Item',
    level: 'beginner',
    category: 'Files & Folders',
    aliases: ['ri', 'rm', 'del', 'rmdir', 'erase'],
    version: '5.1 & 7+',
    safety: 'destructive',
    requiresAdmin: false,
    synopsis: 'Permanently deletes files, folders, and provider items (bypasses Recycle Bin).',
    description: 'Remove-Item deletes files and directories directly from disk—they do NOT go to the Windows Recycle Bin or macOS Trash. Always double-check paths and use `-WhatIf` or `-Confirm` when deleting multiple items.',
    syntax: [
      'Remove-Item [-Path] <string[]> [-Recurse] [-Force] [-WhatIf] [-Confirm]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Path(s) of items to permanently remove.' },
      { name: '-Recurse', type: 'Switch', required: false, pipeline: false, description: 'Deletes a folder and every child file/subfolder inside it.' },
      { name: '-Force', type: 'Switch', required: false, pipeline: false, description: 'Removes hidden or read-only items without skipping.' },
      { name: '-WhatIf', type: 'Switch', required: false, pipeline: false, description: 'Dry-run mode: shows what would be deleted without deleting.' },
      { name: '-Confirm', type: 'Switch', required: false, pipeline: false, description: 'Prompts Y/N before deleting each item.' }
    ],
    examples: [
      {
        title: 'Preview deletion safely with -WhatIf',
        command: 'Remove-Item *.tmp -WhatIf',
        explanation: 'Prints exactly what would be deleted without removing anything.',
        output: 'What if: Performing the operation "Remove File" on target "C:\\Users\\Learner\\cache.tmp".',
        tryable: true
      },
      {
        title: 'Delete a single file',
        command: 'Remove-Item cache.tmp',
        explanation: 'Removes cache.tmp permanently from the current folder.',
        output: '(Deleted permanently.)',
        tryable: true
      }
    ],
    related: ['test-path', 'get-childitem', 'move-item'],
    tips: [
      'Before running `Remove-Item ... -Recurse -Force`, run `Get-ChildItem ...` with the exact same path and inspect the list first.'
    ],
    mistakes: [
      'Assuming deleted files can be restored from the Recycle Bin—they are gone immediately.',
      'Running `Remove-Item $folder\\*` when `$folder` happens to be empty or `$null` (can target `\\*`!).'
    ],
    safetyNote: 'Destructive: permanently deletes items without sending them to the Recycle Bin. Always preview with `-WhatIf` first.'
  },
  {
    id: 'test-path',
    name: 'Test-Path',
    verb: 'Test',
    noun: 'Path',
    level: 'beginner',
    category: 'Files & Folders',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Checks whether a file, folder, or registry path exists and returns True or False.',
    description: 'Test-Path is essential for writing reliable scripts. It prevents errors by verifying whether a file or directory exists before you read, create, copy, or delete it.',
    syntax: [
      'Test-Path [-Path] <string[]> [-PathType <Leaf | Container | Any>] [-NewerThan <datetime>]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Path to check (supports wildcards and PSDrives).' },
      { name: '-PathType', type: 'TestPathType', required: false, pipeline: false, description: '`Leaf` checks if it is a file; `Container` checks if it is a folder.' },
      { name: '-NewerThan', type: 'DateTime', required: false, pipeline: false, description: 'Returns True only if the item was modified after the specified date.' }
    ],
    examples: [
      {
        title: 'Check if a file exists',
        command: 'Test-Path notes.txt',
        explanation: 'Returns a boolean True or False that works neatly inside `if (...)` statements.',
        output: 'True',
        tryable: true
      },
      {
        title: 'Verify a path is specifically a folder',
        command: 'Test-Path Documents -PathType Container',
        explanation: 'Returns True only if Documents exists and is a directory.',
        output: 'True',
        tryable: true
      }
    ],
    related: ['get-childitem', 'new-item', 'get-content'],
    tips: [
      'Pair with `if (-not (Test-Path $dir)) { New-Item -Path $dir -ItemType Directory }` for idempotent setup scripts.'
    ],
    mistakes: [
      'Forgetting `-PathType Leaf` when you need to confirm a path is a file rather than a folder of the same name.'
    ]
  },
  {
    id: 'get-content',
    name: 'Get-Content',
    verb: 'Get',
    noun: 'Content',
    level: 'beginner',
    category: 'Text & Data',
    aliases: ['gc', 'cat', 'type'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Reads text from a file line by line, as a raw string, or live-tails a growing log file.',
    description: 'Get-Content is PowerShell’s file reader. By default it outputs an array of lines (so you can pipe directly to Select-String or Where-Object). Use `-Raw` for a single string (ideal for JSON) or `-Wait` to watch logs live.',
    syntax: [
      'Get-Content [-Path] <string[]> [-TotalCount <long>] [-Tail <int>] [-Raw] [-Wait] [-Encoding <Encoding>]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'Path to the file to read.' },
      { name: '-TotalCount', type: 'Int64', required: false, pipeline: false, description: 'Reads only the first N lines (alias: `-Head`).' },
      { name: '-Tail', type: 'Int32', required: false, pipeline: false, description: 'Reads only the last N lines of the file.' },
      { name: '-Raw', type: 'Switch', required: false, pipeline: false, description: 'Reads the entire file as one single string (much faster for JSON/XML).' },
      { name: '-Wait', type: 'Switch', required: false, pipeline: false, description: 'Keeps the file open and displays newly appended lines in real time.' }
    ],
    examples: [
      {
        title: 'Read a text file',
        command: 'Get-Content notes.txt',
        explanation: 'Displays every line stored in notes.txt.',
        output: 'PowerShell Learning Checklist:\n- Practice Get-Help and Get-Command\n- Master the Object Pipeline\n- Build a daily backup script',
        tryable: true
      },
      {
        title: 'Tail the last 20 lines of a log',
        command: 'Get-Content Logs\\app.log -Tail 20',
        explanation: 'Reads only the end of a log file without loading gigabytes into memory.',
        output: '[INFO] Server started on port 3000\n[WARN] Cache miss for /api/summary\n[ERROR] Connection timeout to replica-02',
        tryable: true
      }
    ],
    related: ['set-content', 'add-content', 'select-string', 'convertfrom-json'],
    tips: [
      'Add `-Raw` when piping a JSON file into `ConvertFrom-Json` for clean parsing and faster performance.',
      'Combine `-Tail 10 -Wait` to replicate Linux `tail -f`.'
    ],
    mistakes: [
      'Reading a multi-GB log file without `-TotalCount` or `-Tail`, which can exhaust memory.'
    ]
  },
  {
    id: 'set-content',
    name: 'Set-Content',
    verb: 'Set',
    noun: 'Content',
    level: 'beginner',
    category: 'Text & Data',
    aliases: ['sc'],
    version: '5.1 & 7+',
    safety: 'caution',
    requiresAdmin: false,
    synopsis: 'Writes or completely replaces the contents of a file.',
    description: 'Set-Content saves text or object strings to a file. If the file already exists, it **replaces all previous contents**. If it does not exist, Set-Content creates it.',
    syntax: [
      'Set-Content [-Path] <string[]> [-Value] <object[]> [-Encoding <Encoding>] [-NoNewline] [-WhatIf]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: false, description: 'Target file path to write or overwrite.' },
      { name: '-Value', type: 'Object[]', required: true, pipeline: true, description: 'Content to write into the file.' },
      { name: '-Encoding', type: 'Encoding', required: false, pipeline: false, description: 'File encoding (PowerShell 7+ defaults to UTF-8 without BOM).' },
      { name: '-NoNewline', type: 'Switch', required: false, pipeline: false, description: 'Omits trailing newline characters.' }
    ],
    examples: [
      {
        title: 'Create or overwrite a config note',
        command: 'Set-Content -Path status.txt -Value "Build succeeded"',
        explanation: 'Writes a single line into status.txt, replacing anything that was there before.',
        output: '(File status.txt updated.)',
        tryable: true
      }
    ],
    related: ['add-content', 'get-content', 'new-item'],
    tips: [
      'Prefer `Set-Content` over `>` redirection when you want explicit control over file `-Encoding` (like UTF-8).'
    ],
    mistakes: [
      'Using `Set-Content` inside a loop when you meant to append lines—use `Add-Content` instead so you do not lose earlier lines!'
    ],
    safetyNote: 'Overwrites the entire target file without warning if it already exists.'
  },
  {
    id: 'add-content',
    name: 'Add-Content',
    verb: 'Add',
    noun: 'Content',
    level: 'beginner',
    category: 'Text & Data',
    aliases: ['ac'],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Appends new lines or values to the end of a file without deleting existing data.',
    description: 'Add-Content is perfect for simple script logging and adding entries to text files. It preserves all existing content and creates the file automatically if it is missing.',
    syntax: [
      'Add-Content [-Path] <string[]> [-Value] <object[]> [-Encoding <Encoding>] [-NoNewline]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: false, description: 'File to append to (created if missing).' },
      { name: '-Value', type: 'Object[]', required: true, pipeline: true, description: 'Data or text line to append.' },
      { name: '-Encoding', type: 'Encoding', required: false, pipeline: false, description: 'Character encoding for written text.' }
    ],
    examples: [
      {
        title: 'Append a timestamped log entry',
        command: 'Add-Content -Path notes.txt -Value "$(Get-Date -Format s) Backup finished"',
        explanation: 'Adds a clean ISO-timestamped line to the bottom of notes.txt.',
        output: '(Appended to notes.txt.)',
        tryable: false
      }
    ],
    related: ['set-content', 'get-content', 'start-transcript'],
    tips: [
      'For full session auditing (including every command run and console output), use `Start-Transcript` instead of manual `Add-Content` calls.'
    ],
    mistakes: [
      'Mixing encodings between `Set-Content` and `Add-Content` in Windows PowerShell 5.1.'
    ]
  },
  {
    id: 'clear-host',
    name: 'Clear-Host',
    verb: 'Clear',
    noun: 'Host',
    level: 'beginner',
    category: 'Basics & Output',
    aliases: ['cls', 'clear'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Clears the visible terminal screen without erasing your command history or variables.',
    description: 'Clear-Host tidies up a cluttered console window so your next output starts cleanly at the top. All variables, functions, and command history remain untouched.',
    syntax: ['Clear-Host'],
    parameters: [],
    examples: [
      {
        title: 'Clear the terminal output',
        command: 'Clear-Host',
        explanation: 'Wipes the screen buffer cleanly (Ctrl+L also works in interactive shells).',
        output: '(Terminal cleared)',
        tryable: true
      }
    ],
    related: ['write-host', 'get-location'],
    tips: [
      'Press `Ctrl+L` in PowerShell 7+ (via PSReadLine) to clear the screen without even pressing Enter.'
    ],
    mistakes: [
      'Expecting `Clear-Host` to reset variables—it only clears displayed text.'
    ]
  },
  {
    id: 'write-host',
    name: 'Write-Host',
    verb: 'Write',
    noun: 'Host',
    level: 'beginner',
    category: 'Basics & Output',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Prints formatted, colored status messages directly to the terminal screen.',
    description: 'Write-Host displays friendly UI messages with foreground and background colors. Unlike `Write-Output`, it writes to the Information/host stream rather than passing objects down the pipeline.',
    syntax: [
      'Write-Host [[-Object] <object>] [-ForegroundColor <ConsoleColor>] [-BackgroundColor <ConsoleColor>] [-NoNewline]'
    ],
    parameters: [
      { name: '-Object', type: 'Object', required: false, pipeline: true, description: 'Text or object to display on screen.' },
      { name: '-ForegroundColor', type: 'ConsoleColor', required: false, pipeline: false, description: 'Text color such as Green, Cyan, Yellow, or Red.' },
      { name: '-BackgroundColor', type: 'ConsoleColor', required: false, pipeline: false, description: 'Optional background highlight color.' },
      { name: '-NoNewline', type: 'Switch', required: false, pipeline: false, description: 'Keeps the cursor on the same line after printing.' }
    ],
    examples: [
      {
        title: 'Display a colored status message',
        command: 'Write-Host "Deployment Complete!" -ForegroundColor Green',
        explanation: 'Outputs a bright green message for human readers.',
        output: 'Deployment Complete!',
        tryable: true
      }
    ],
    related: ['clear-host', 'get-date', 'start-transcript'],
    tips: [
      'Use `Write-Host` for human-facing status banners, and `Write-Output` (or bare expressions) when returning data from functions to a pipeline.',
      'For reusable scripts, `Write-Verbose` and `Write-Information` give callers better control over verbosity.'
    ],
    mistakes: [
      'Trying to capture `Write-Host` output into a variable (`$x = Write-Host "hi"` leaves `$x` empty).'
    ]
  },
  {
    id: 'get-date',
    name: 'Get-Date',
    verb: 'Get',
    noun: 'Date',
    level: 'beginner',
    category: 'Basics & Output',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Gets the current date and time as a .NET DateTime object or formatted string.',
    description: 'Get-Date is used constantly for timestamping logs, naming backups, calculating expiration dates with `.AddDays()`, and measuring elapsed durations.',
    syntax: [
      'Get-Date [-Format <string>] [-UFormat <string>] [-Date <datetime>] [-AsUTC]'
    ],
    parameters: [
      { name: '-Format', type: 'String', required: false, pipeline: false, description: 'Formats date with .NET format strings (e.g., `yyyy-MM-dd` or `s`).' },
      { name: '-Date', type: 'DateTime', required: false, pipeline: true, description: 'Parses or converts a specific date instead of using now.' },
      { name: '-AsUTC', type: 'Switch', required: false, pipeline: false, description: 'Returns Coordinated Universal Time (UTC) in PowerShell 7+.' }
    ],
    examples: [
      {
        title: 'Display current date and time',
        command: 'Get-Date',
        explanation: 'Returns a full DateTime object with DayOfWeek, Year, Month, Hour, etc.',
        output: 'Saturday, December 26, 2026 11:26:14 AM',
        tryable: true
      },
      {
        title: 'Generate a filename-safe date stamp',
        command: 'Get-Date -Format "yyyy-MM-dd"',
        explanation: 'Ideal for daily backup archives or log filenames.',
        output: '2026-12-26',
        tryable: true
      }
    ],
    related: ['get-member', 'measure-command', 'add-content'],
    tips: [
      'Do date math directly on the object: `(Get-Date).AddDays(-7)` gives you the exact DateTime one week ago.',
      'Be careful: `mm` means minutes while `MM` means months!'
    ],
    mistakes: [
      'Using `-Format "yyyy-mm-dd"` (lowercase `mm` prints minutes instead of the month!).'
    ]
  }
];
