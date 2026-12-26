'use strict';

module.exports = [
  {
    id: 'get-winevent',
    name: 'Get-WinEvent',
    verb: 'Get',
    noun: 'WinEvent',
    level: 'advanced',
    category: 'Logs & Diagnostics',
    aliases: [],
    version: '5.1 & 7+ (Windows)',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Queries Windows Event Logs rapidly using server-side hashtable filters.',
    description: 'Get-WinEvent replaces the deprecated `Get-EventLog`. It can read classic logs (System, Application, Security) plus hundreds of modern Operational logs, and `-FilterHashtable` pushes filtering directly into the OS event engine for blazing speed.',
    syntax: [
      'Get-WinEvent -FilterHashtable <hashtable[]> [-MaxEvents <long>]',
      'Get-WinEvent -ListLog <string[]>'
    ],
    parameters: [
      { name: '-FilterHashtable', type: 'Hashtable[]', required: false, pipeline: false, description: 'Keys include `LogName`, `Id`, `Level` (1=Critical, 2=Error, 3=Warning), `StartTime`, `EndTime`.' },
      { name: '-MaxEvents', type: 'Int64', required: false, pipeline: false, description: 'Limits how many newest events are returned.' },
      { name: '-ListLog', type: 'String[]', required: false, pipeline: false, description: 'Lists matching event logs and record counts.' }
    ],
    examples: [
      {
        title: 'Fetch the 10 latest System errors',
        command: 'Get-WinEvent -FilterHashtable @{ LogName = "System"; Level = 2 } -MaxEvents 10',
        explanation: 'Level 2 filters specifically for Errors right at the OS level.',
        output: 'TimeCreated           Id LevelDisplayName Message\n-----------           -- ---------------- -------\n12/26/2026 10:12 AM 7031 Error            The DNS Client service terminated unexpectedly.',
        tryable: false
      }
    ],
    related: ['select-string', 'get-ciminstance', 'start-transcript'],
    tips: [
      'Always use `-FilterHashtable` instead of piping `Get-WinEvent | Where-Object`—it is often 50x faster on large logs.',
      'Reading the `Security` event log requires Administrator elevation.'
    ],
    mistakes: [
      'Forgetting `-MaxEvents` when exploring a busy log with hundreds of thousands of entries.'
    ]
  },
  {
    id: 'get-ciminstance',
    name: 'Get-CimInstance',
    verb: 'Get',
    noun: 'CimInstance',
    level: 'advanced',
    category: 'System & WMI/CIM',
    aliases: ['gcim'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Queries deep hardware, OS, BIOS, disk, and system inventory data via CIM/WMI.',
    description: 'Get-CimInstance is the modern, WSMan-friendly replacement for `Get-WmiObject`. Use it to gather CPU specs, RAM capacity, OS build, last boot time, disk health, and installed updates across local or remote machines.',
    syntax: [
      'Get-CimInstance [-ClassName] <string> [-Filter <string>] [-ComputerName <string[]>]'
    ],
    parameters: [
      { name: '-ClassName', type: 'String', required: true, pipeline: false, description: 'CIM class such as `Win32_OperatingSystem`, `Win32_LogicalDisk`, or `Win32_BIOS`.' },
      { name: '-Filter', type: 'String', required: false, pipeline: false, description: 'WQL filter string such as `"DriveType=3"` for local fixed disks.' },
      { name: '-ComputerName', type: 'String[]', required: false, pipeline: false, description: 'Queries remote Windows machines over WinRM/WSMan.' }
    ],
    examples: [
      {
        title: 'Check OS version and last boot time',
        command: 'Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, LastBootUpTime',
        explanation: 'Retrieves exact OS details and uptime information.',
        output: 'Caption                   Version    LastBootUpTime\n-------                   -------    --------------\nMicrosoft Windows 11 Pro  10.0.26100 12/25/2026 8:04:12 AM',
        tryable: false
      }
    ],
    related: ['get-process', 'invoke-command', 'get-winevent'],
    tips: [
      'For querying dozens of remote hosts, create one reusable `New-CimSession` instead of passing `-ComputerName` repeatedly.'
    ],
    mistakes: [
      'Using deprecated `Get-WmiObject` (it was removed in PowerShell 7+).'
    ]
  },
  {
    id: 'invoke-command',
    name: 'Invoke-Command',
    verb: 'Invoke',
    noun: 'Command',
    level: 'advanced',
    category: 'Remoting & Jobs',
    aliases: ['icm'],
    version: '5.1 & 7+',
    safety: 'caution',
    requiresAdmin: true,
    synopsis: 'Runs a script block or script file simultaneously across one or hundreds of remote computers.',
    description: 'Invoke-Command is the backbone of enterprise PowerShell automation. It runs your code in parallel across remote servers via WinRM or SSH, brings back structured deserialized objects, and tags every result with `PSComputerName`.',
    syntax: [
      'Invoke-Command -ComputerName <string[]> -ScriptBlock <scriptblock> [-Credential <pscredential>]',
      'Invoke-Command -Session <PSSession[]> -FilePath <string>'
    ],
    parameters: [
      { name: '-ComputerName', type: 'String[]', required: false, pipeline: false, description: 'List of target hostnames (supports parallel fan-out, default throttle 32).' },
      { name: '-ScriptBlock', type: 'ScriptBlock', required: true, pipeline: false, description: 'Code block executed on every remote host.' },
      { name: '-ArgumentList', type: 'Object[]', required: false, pipeline: false, description: 'Passes local values into the remote script block.' },
      { name: '-ThrottleLimit', type: 'Int32', required: false, pipeline: false, description: 'Maximum simultaneous remote connections (default: 32).' }
    ],
    examples: [
      {
        title: 'Check a service across multiple servers',
        command: 'Invoke-Command -ComputerName web01, web02 -ScriptBlock { Get-Service -Name W3SVC }',
        explanation: 'Queries both servers concurrently and displays `PSComputerName` automatically.',
        output: 'Status   Name   DisplayName            PSComputerName\n------   ----   -----------            --------------\nRunning  W3SVC  World Wide Web Pub...  web01\nRunning  W3SVC  World Wide Web Pub...  web02',
        tryable: false
      }
    ],
    related: ['enter-pssession', 'start-job', 'foreach-parallel'],
    tips: [
      'Reference local variables inside a remote `-ScriptBlock` cleanly using the `$using:myVar` scope modifier!'
    ],
    mistakes: [
      'Expecting local variables like `$serviceName` to exist inside the remote `{ ... }` block without `$using:` or `-ArgumentList`.'
    ],
    safetyNote: 'Executes commands on remote systems—always verify target hostnames before running state-changing scripts.'
  },
  {
    id: 'enter-pssession',
    name: 'Enter-PSSession',
    verb: 'Enter',
    noun: 'PSSession',
    level: 'advanced',
    category: 'Remoting & Jobs',
    aliases: ['etsn'],
    version: '5.1 & 7+',
    safety: 'caution',
    requiresAdmin: true,
    synopsis: 'Opens an interactive 1-to-1 remote PowerShell terminal over WinRM or SSH.',
    description: 'Enter-PSSession is PowerShell’s equivalent of SSHing into a server. Your prompt updates to `[server01]: PS C:\\>` so every command runs directly on that remote machine until you type `Exit-PSSession`.',
    syntax: [
      'Enter-PSSession -ComputerName <string> [-Credential <pscredential>]',
      'Enter-PSSession -HostName <string> -UserName <string>  # SSH in PS 7+'
    ],
    parameters: [
      { name: '-ComputerName', type: 'String', required: false, pipeline: false, description: 'Remote Windows computer configured with WinRM (`Enable-PSRemoting`).' },
      { name: '-HostName', type: 'String', required: false, pipeline: false, description: 'Remote host for cross-platform SSH remoting (PowerShell 7+).' },
      { name: '-Session', type: 'PSSession', required: false, pipeline: false, description: 'Attaches to an existing persistent session.' }
    ],
    examples: [
      {
        title: 'Start an interactive remote session',
        command: 'Enter-PSSession -ComputerName server01',
        explanation: 'Drops you directly into a live shell on server01.',
        output: '[server01]: PS C:\\Users\\Admin\\Documents>',
        tryable: false
      }
    ],
    related: ['invoke-command', 'start-job'],
    tips: [
      'Use `Enter-PSSession` for interactive troubleshooting, and `Invoke-Command` inside scripts and multi-server automation.'
    ],
    mistakes: [
      'Using `Enter-PSSession` inside an automated script—it is strictly for interactive humans.'
    ],
    safetyNote: 'Gives direct interactive control over a remote machine. Exit cleanly with `Exit-PSSession`.'
  },
  {
    id: 'start-job',
    name: 'Start-Job',
    verb: 'Start',
    noun: 'Job',
    level: 'advanced',
    category: 'Remoting & Jobs',
    aliases: ['sajb'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Runs long-running commands asynchronously in the background so your prompt stays free.',
    description: 'Start-Job spawns a separate background PowerShell process to handle slow tasks like large downloads or log scans. You can check status with `Get-Job`, wait with `Wait-Job`, fetch results with `Receive-Job`, and clean up with `Remove-Job`.',
    syntax: [
      'Start-Job [-ScriptBlock] <scriptblock> [-Name <string>] [-ArgumentList <object[]>]'
    ],
    parameters: [
      { name: '-ScriptBlock', type: 'ScriptBlock', required: true, pipeline: false, description: 'Work to execute asynchronously in the background.' },
      { name: '-Name', type: 'String', required: false, pipeline: false, description: 'Friendly job label for easy tracking.' },
      { name: '-ArgumentList', type: 'Object[]', required: false, pipeline: false, description: 'Arguments passed to the background job.' }
    ],
    examples: [
      {
        title: 'Launch a named background job',
        command: 'Start-Job -Name "LogScan" -ScriptBlock { Start-Sleep 2; "Scan complete" }',
        explanation: 'Returns immediately while the work runs in the background.',
        output: 'Id   Name      PSJobTypeName   State     HasMoreData  Location\n--   ----      -------------   -----     -----------  --------\n1    LogScan   BackgroundJob   Running   True         localhost',
        tryable: false
      }
    ],
    related: ['foreach-parallel', 'invoke-command'],
    tips: [
      'In PowerShell 7+, `Start-ThreadJob` starts much faster and uses far less memory than process-based `Start-Job`.'
    ],
    mistakes: [
      'Forgetting to run `Receive-Job -Id 1 -Keep`—without `-Keep`, output is cleared from the job buffer once read.'
    ]
  },
  {
    id: 'foreach-parallel',
    name: 'ForEach-Object -Parallel',
    verb: 'ForEach',
    noun: 'Object',
    level: 'advanced',
    category: 'Remoting & Jobs',
    aliases: [],
    version: '7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Processes pipeline items concurrently across multiple lightweight threads in PowerShell 7+.',
    description: 'Introduced in PowerShell 7, the `-Parallel` switch dramatically speeds up I/O-bound loops such as pinging 100 endpoints, calling REST APIs, or checking many servers concurrently.',
    syntax: [
      'ForEach-Object -Parallel <scriptblock> [-ThrottleLimit <int>] [-AsJob]'
    ],
    parameters: [
      { name: '-Parallel', type: 'ScriptBlock', required: true, pipeline: false, description: 'Script block executed concurrently per pipeline input object.' },
      { name: '-ThrottleLimit', type: 'Int32', required: false, pipeline: false, description: 'Max number of parallel threads running at once (default: 5).' },
      { name: '-AsJob', type: 'Switch', required: false, pipeline: false, description: 'Runs the whole parallel batch as a background job.' }
    ],
    examples: [
      {
        title: 'Ping multiple hosts concurrently',
        command: '1..4 | ForEach-Object -Parallel { "Worker $_ running on thread $([System.Threading.Thread]::CurrentThread.ManagedThreadId)" } -ThrottleLimit 4',
        explanation: 'Runs four concurrent threads simultaneously instead of waiting sequentially.',
        output: 'Worker 2 running on thread 14\nWorker 1 running on thread 11\nWorker 4 running on thread 16\nWorker 3 running on thread 12',
        tryable: false
      }
    ],
    related: ['foreach-object', 'start-job', 'invoke-command'],
    tips: [
      'Use `$using:variableName` to read variables defined outside the `-Parallel` block.',
      'Parallel runspaces are best for **network/I/O-bound** work; simple fast CPU loops are actually slower due to thread startup overhead.'
    ],
    mistakes: [
      'Trying to mutate a shared ArrayList or file from multiple threads simultaneously without thread synchronization.'
    ]
  },
  {
    id: 'invoke-restmethod',
    name: 'Invoke-RestMethod',
    verb: 'Invoke',
    noun: 'RestMethod',
    level: 'advanced',
    category: 'Web & APIs',
    aliases: ['irm'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Calls REST APIs and automatically parses JSON/XML responses into PowerShell objects.',
    description: 'Invoke-RestMethod is the gold standard for integrating PowerShell with cloud APIs, GitHub, Slack, Jira, or local Node.js backends. It handles GET, POST, PUT, DELETE, bearer tokens, headers, and auto-deserializes JSON.',
    syntax: [
      'Invoke-RestMethod [-Uri] <uri> [-Method <WebRequestMethod>] [-Headers <IDictionary>] [-Body <object>] [-ContentType <string>]'
    ],
    parameters: [
      { name: '-Uri', type: 'Uri', required: true, pipeline: false, description: 'Target HTTPS API endpoint.' },
      { name: '-Method', type: 'WebRequestMethod', required: false, pipeline: false, description: 'HTTP verb: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`.' },
      { name: '-Headers', type: 'IDictionary', required: false, pipeline: false, description: 'Hashtable of HTTP headers such as `Authorization`.' },
      { name: '-Body', type: 'Object', required: false, pipeline: false, description: 'Request body (often JSON from `ConvertTo-Json`).' },
      { name: '-ContentType', type: 'String', required: false, pipeline: false, description: 'MIME type such as `application/json`.' }
    ],
    examples: [
      {
        title: 'POST JSON data to a REST endpoint',
        command: '$body = @{ name = "PowerShell" } | ConvertTo-Json\nInvoke-RestMethod -Uri "https://api.example.com/items" -Method Post -Body $body -ContentType "application/json"',
        explanation: 'Sends a JSON payload and automatically parses the JSON response object.',
        output: 'id    name        created\n--    ----        -------\n42    PowerShell  2026-12-26T05:56:00Z',
        tryable: false
      }
    ],
    related: ['invoke-webrequest', 'convertto-json', 'convertfrom-json'],
    tips: [
      'In PowerShell 7+, use `-Authentication Bearer -Token $secureToken` for clean, secure token auth.'
    ],
    mistakes: [
      'Forgetting `-ContentType "application/json"` when posting JSON bodies to strict APIs.'
    ]
  },
  {
    id: 'invoke-webrequest',
    name: 'Invoke-WebRequest',
    verb: 'Invoke',
    noun: 'WebRequest',
    level: 'advanced',
    category: 'Web & APIs',
    aliases: ['iwr'],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Downloads files and returns full HTTP responses including status codes, headers, and raw body.',
    description: 'Whereas `Invoke-RestMethod` unwraps JSON data immediately, `Invoke-WebRequest` gives you the entire HTTP response envelope—status code, response headers, cookies, content length—and supports saving files directly via `-OutFile`.',
    syntax: [
      'Invoke-WebRequest [-Uri] <uri> [-OutFile <string>] [-Method <WebRequestMethod>] [-Headers <IDictionary>]'
    ],
    parameters: [
      { name: '-Uri', type: 'Uri', required: true, pipeline: false, description: 'URL of the webpage or file to fetch.' },
      { name: '-OutFile', type: 'String', required: false, pipeline: false, description: 'Downloads the response body straight to disk.' },
      { name: '-SkipHttpErrorCheck', type: 'Switch', required: false, pipeline: false, description: 'PowerShell 7+: returns 4xx/5xx responses instead of throwing.' }
    ],
    examples: [
      {
        title: 'Check an HTTP status code and headers',
        command: '$r = Invoke-WebRequest -Uri "http://localhost:3000/api/health"\n$r.StatusCode',
        explanation: 'Inspects the HTTP response code cleanly for uptime checks.',
        output: '200',
        tryable: false
      }
    ],
    related: ['invoke-restmethod', 'test-netconnection', 'get-filehash'],
    tips: [
      'For huge file downloads in Windows PowerShell 5.1, setting `$ProgressPreference = "SilentlyContinue"` makes `Invoke-WebRequest` dramatically faster.'
    ],
    mistakes: [
      'Using `Invoke-WebRequest` when you just wanted parsed JSON objects—prefer `Invoke-RestMethod` for JSON APIs.'
    ]
  },
  {
    id: 'test-netconnection',
    name: 'Test-NetConnection',
    verb: 'Test',
    noun: 'NetConnection',
    level: 'advanced',
    category: 'Networking',
    aliases: ['tnc'],
    version: '5.1 & 7+ (Windows)',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Diagnoses network connectivity, TCP ports, DNS resolution, and traceroute paths.',
    description: 'Test-NetConnection combines `ping`, `telnet`, and `tracert` into one structured command. Use `-Port` to verify immediately whether a firewall blocks a web server, database, or SSH port.',
    syntax: [
      'Test-NetConnection [[-ComputerName] <string>] [-Port <int>] [-TraceRoute] [-InformationLevel <string>]'
    ],
    parameters: [
      { name: '-ComputerName', type: 'String', required: false, pipeline: false, description: 'Hostname or IP address to test.' },
      { name: '-Port', type: 'Int32', required: false, pipeline: false, description: 'TCP port number to verify (e.g., 443, 5432, 22).' },
      { name: '-TraceRoute', type: 'Switch', required: false, pipeline: false, description: 'Traces network hops to the destination.' }
    ],
    examples: [
      {
        title: 'Test whether port 443 is reachable',
        command: 'Test-NetConnection -ComputerName example.com -Port 443',
        explanation: 'Confirms both DNS resolution and TCP handshake success.',
        output: 'ComputerName     : example.com\nRemoteAddress    : 93.184.216.34\nRemotePort       : 443\nTcpTestSucceeded : True',
        tryable: true
      }
    ],
    related: ['get-netipaddress', 'invoke-webrequest'],
    tips: [
      'Pass `-InformationLevel Quiet` in scripts to get a simple `True` or `False` boolean.'
    ],
    mistakes: [
      'Assuming a failed ping means the server is offline—many firewalls block ICMP ping while keeping TCP port 443 open.'
    ]
  },
  {
    id: 'get-netipaddress',
    name: 'Get-NetIPAddress',
    verb: 'Get',
    noun: 'NetIPAddress',
    level: 'advanced',
    category: 'Networking',
    aliases: [],
    version: '5.1 & 7+ (Windows)',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Retrieves structured IPv4 and IPv6 addresses configured on all network adapters.',
    description: 'Unlike parsing messy text from `ipconfig`, Get-NetIPAddress returns rich objects you can filter cleanly by `-AddressFamily IPv4`, interface alias, or prefix origin (DHCP vs Manual).',
    syntax: [
      'Get-NetIPAddress [-AddressFamily <IPv4 | IPv6>] [-InterfaceAlias <string[]>]'
    ],
    parameters: [
      { name: '-AddressFamily', type: 'AddressFamily', required: false, pipeline: false, description: 'Filters strictly to `IPv4` or `IPv6`.' },
      { name: '-InterfaceAlias', type: 'String[]', required: false, pipeline: false, description: 'Adapter name such as `Wi-Fi` or `Ethernet`.' }
    ],
    examples: [
      {
        title: 'Show only IPv4 addresses cleanly',
        command: 'Get-NetIPAddress -AddressFamily IPv4 | Format-Table InterfaceAlias, IPAddress, PrefixLength -AutoSize',
        explanation: 'Prints a crisp summary of active IPv4 adapters.',
        output: 'InterfaceAlias              IPAddress     PrefixLength\n--------------              ---------     ------------\nWi-Fi                       192.168.1.42            24\nLoopback Pseudo-Interface 1 127.0.0.1                8',
        tryable: true
      }
    ],
    related: ['test-netconnection', 'get-ciminstance'],
    tips: [
      'Filter out loopback easily by piping to `Where-Object IPAddress -ne "127.0.0.1"`.'
    ],
    mistakes: [
      'Scraping `ipconfig` output with fragile regex instead of querying objects directly.'
    ]
  },
  {
    id: 'get-executionpolicy',
    name: 'Get-ExecutionPolicy',
    verb: 'Get',
    noun: 'ExecutionPolicy',
    level: 'advanced',
    category: 'Security & Permissions',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Displays the script execution policy settings across every PowerShell scope.',
    description: 'PowerShell’s Execution Policy is a safety feature (not a security boundary) that helps prevent accidental execution of untrusted `.ps1` scripts. Use `-List` to inspect all scopes in precedence order.',
    syntax: [
      'Get-ExecutionPolicy [-List] [-Scope <ExecutionPolicyScope>]'
    ],
    parameters: [
      { name: '-List', type: 'Switch', required: false, pipeline: false, description: 'Shows policies for MachinePolicy, UserPolicy, Process, CurrentUser, and LocalMachine.' }
    ],
    examples: [
      {
        title: 'Inspect all execution policy scopes',
        command: 'Get-ExecutionPolicy -List',
        explanation: 'Reveals why a policy override might be taking precedence.',
        output: '        Scope ExecutionPolicy\n        ----- ---------------\nMachinePolicy       Undefined\n   UserPolicy       Undefined\n      Process       Undefined\n  CurrentUser    RemoteSigned\n LocalMachine       Undefined',
        tryable: true
      }
    ],
    related: ['set-executionpolicy', 'get-acl'],
    tips: [
      'Top rows in `-List` (`MachinePolicy`, `UserPolicy`) are controlled by Group Policy and override lower scopes.'
    ],
    mistakes: [
      'Running `Get-ExecutionPolicy` without `-List` and wondering why `Set-ExecutionPolicy` appeared to have no effect.'
    ]
  },
  {
    id: 'set-executionpolicy',
    name: 'Set-ExecutionPolicy',
    verb: 'Set',
    noun: 'ExecutionPolicy',
    level: 'advanced',
    category: 'Security & Permissions',
    aliases: [],
    version: '5.1 & 7+ (Windows)',
    safety: 'caution',
    requiresAdmin: false,
    synopsis: 'Changes which PowerShell scripts are allowed to run in a given scope.',
    description: 'Set-ExecutionPolicy lets developers run local `.ps1` scripts while still requiring signatures on downloaded internet scripts (`RemoteSigned` is the recommended safe balance for everyday learning).',
    syntax: [
      'Set-ExecutionPolicy [-ExecutionPolicy] <ExecutionPolicy> [-Scope <ExecutionPolicyScope>] [-Force]'
    ],
    parameters: [
      { name: '-ExecutionPolicy', type: 'ExecutionPolicy', required: true, pipeline: false, description: '`Restricted`, `RemoteSigned`, `AllSigned`, or `Bypass`.' },
      { name: '-Scope', type: 'ExecutionPolicyScope', required: false, pipeline: false, description: 'Prefer `CurrentUser` (no admin needed) or `Process` (temporary).' }
    ],
    examples: [
      {
        title: 'Safely allow your own local scripts',
        command: 'Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser',
        explanation: 'Runs your local scripts cleanly while requiring digital signatures on remote scripts.',
        output: '(Execution policy updated for CurrentUser.)',
        tryable: false
      }
    ],
    related: ['get-executionpolicy', 'get-filehash'],
    tips: [
      'Avoid setting `Bypass` permanently at `LocalMachine` scope; `RemoteSigned` for `CurrentUser` is safer and does not require Administrator rights.'
    ],
    mistakes: [
      'Blindly running `Set-ExecutionPolicy Unrestricted` as Administrator when `RemoteSigned -Scope CurrentUser` solves the issue cleanly.'
    ],
    safetyNote: 'Use `RemoteSigned -Scope CurrentUser` rather than permanently weakening machine-wide policy.'
  },
  {
    id: 'get-acl',
    name: 'Get-Acl',
    verb: 'Get',
    noun: 'Acl',
    level: 'advanced',
    category: 'Security & Permissions',
    aliases: [],
    version: '5.1 & 7+ (Windows)',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Reads the owner and NTFS permission rules (Access Control List) on files, folders, or registry keys.',
    description: 'Get-Acl audits who has Read, Modify, or FullControl access on sensitive directories and scripts. Pair it with `.Access` to inspect individual allow/deny entries.',
    syntax: [
      'Get-Acl [[-Path] <string[]>] [-Audit]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: false, pipeline: true, description: 'File, folder, or registry path to inspect.' },
      { name: '-Audit', type: 'Switch', required: false, pipeline: false, description: 'Also returns System Access Control List (SACL) audit entries (requires Admin).' }
    ],
    examples: [
      {
        title: 'Inspect detailed permission entries',
        command: '(Get-Acl Projects).Access | Select-Object IdentityReference, FileSystemRights, AccessControlType',
        explanation: 'Expands the `.Access` rule list into a readable security audit table.',
        output: 'IdentityReference   FileSystemRights AccessControlType\n-----------------   ---------------- -----------------\nDESKTOP\\Learner     FullControl      Allow\nBUILTIN\\Users       ReadAndExecute   Allow',
        tryable: false
      }
    ],
    related: ['get-executionpolicy', 'get-filehash'],
    tips: [
      'Save a backup of permissions with `Get-Acl folder | Export-Clixml acl-backup.xml` before editing ACLs with `Set-Acl`.'
    ],
    mistakes: [
      'Expecting POSIX `chmod` permissions on Linux—`Get-Acl` is primarily for Windows NTFS/Registry security descriptors.'
    ]
  },
  {
    id: 'get-filehash',
    name: 'Get-FileHash',
    verb: 'Get',
    noun: 'FileHash',
    level: 'advanced',
    category: 'Security & Permissions',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Computes cryptographic SHA256/SHA512 checksums to verify file integrity and detect duplicates.',
    description: 'Get-FileHash confirms downloaded installers were not corrupted or tampered with, works cross-platform, and makes finding identical duplicate files effortless.',
    syntax: [
      'Get-FileHash [-Path] <string[]> [-Algorithm <SHA256 | SHA384 | SHA512 | MD5>]'
    ],
    parameters: [
      { name: '-Path', type: 'String[]', required: true, pipeline: true, description: 'File(s) to hash.' },
      { name: '-Algorithm', type: 'String', required: false, pipeline: false, description: 'Hash algorithm (defaults to `SHA256`).' }
    ],
    examples: [
      {
        title: 'Verify a file’s SHA256 checksum',
        command: 'Get-FileHash notes.txt -Algorithm SHA256',
        explanation: 'Produces the unique 64-character hexadecimal fingerprint of notes.txt.',
        output: 'Algorithm  Hash                                                              Path\n---------  ----                                                              ----\nSHA256     A9B2F0C84D1E7A55E129C4D8B19023F8A7C6E5B4D3C2A1F0E9D8C7B6A5F4E3D2  C:\\Users\\Learner\\notes.txt',
        tryable: true
      }
    ],
    related: ['invoke-webrequest', 'group-object'],
    tips: [
      'Compare hashes in PowerShell without eyestrain: `(Get-FileHash app.zip).Hash -eq $expectedHash` (PowerShell `-eq` is case-insensitive!).'
    ],
    mistakes: [
      'Using `MD5` for security verification—always prefer `SHA256` or `SHA512`.'
    ]
  },
  {
    id: 'start-transcript',
    name: 'Start-Transcript',
    verb: 'Start',
    noun: 'Transcript',
    level: 'advanced',
    category: 'Scripting & Automation',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'modify',
    requiresAdmin: false,
    synopsis: 'Records an entire PowerShell session—every command and output—into a timestamped log file.',
    description: 'Start-Transcript is priceless for auditing automation runs, debugging scheduled scripts, and documenting maintenance windows. Stop recording anytime with `Stop-Transcript`.',
    syntax: [
      'Start-Transcript [[-Path] <string>] [-Append] [-IncludeInvocationHeader] [-NoClobber]'
    ],
    parameters: [
      { name: '-Path', type: 'String', required: false, pipeline: false, description: 'Custom log file path (defaults to your Documents folder).' },
      { name: '-Append', type: 'Switch', required: false, pipeline: false, description: 'Appends to an existing transcript instead of overwriting.' },
      { name: '-IncludeInvocationHeader', type: 'Switch', required: false, pipeline: false, description: 'Stamps the exact start time of each command executed.' }
    ],
    examples: [
      {
        title: 'Log a script run for auditing',
        command: 'Start-Transcript -Path "Logs\\deploy.log" -Append',
        explanation: 'Captures metadata (host, user, PS version) plus all console output until `Stop-Transcript`.',
        output: 'Transcript started, output file is Logs\\deploy.log',
        tryable: false
      }
    ],
    related: ['add-content', 'get-winevent', 'register-scheduledtask'],
    tips: [
      'Wrap script bodies in `try { Start-Transcript ... } finally { Stop-Transcript }` so the transcript closes cleanly even after an error.'
    ],
    mistakes: [
      'Accidentally logging plaintext passwords typed with `Read-Host` without `-AsSecureString`.'
    ]
  },
  {
    id: 'register-scheduledtask',
    name: 'Register-ScheduledTask',
    verb: 'Register',
    noun: 'ScheduledTask',
    level: 'advanced',
    category: 'Scripting & Automation',
    aliases: [],
    version: '5.1 & 7+ (Windows)',
    safety: 'caution',
    requiresAdmin: true,
    synopsis: 'Automates running PowerShell scripts daily, at logon, or on a recurring schedule.',
    description: 'Register-ScheduledTask turns a useful `.ps1` script into hands-off automation by combining an Action (`New-ScheduledTaskAction`), a Trigger (`New-ScheduledTaskTrigger`), and optional Settings.',
    syntax: [
      'Register-ScheduledTask -TaskName <string> -Action <CimInstance[]> -Trigger <CimInstance[]> [-Description <string>]'
    ],
    parameters: [
      { name: '-TaskName', type: 'String', required: true, pipeline: false, description: 'Unique name displayed in Windows Task Scheduler.' },
      { name: '-Action', type: 'CimInstance[]', required: true, pipeline: false, description: 'Defines `pwsh.exe -File C:\\Scripts\\backup.ps1`.' },
      { name: '-Trigger', type: 'CimInstance[]', required: true, pipeline: false, description: 'Schedule such as `-Daily -At 3am` or `-AtLogOn`.' }
    ],
    examples: [
      {
        title: 'Schedule a daily backup script at 3:00 AM',
        command: '$action = New-ScheduledTaskAction -Execute "pwsh.exe" -Argument "-File C:\\Scripts\\backup.ps1"\n$trigger = New-ScheduledTaskTrigger -Daily -At 3am\nRegister-ScheduledTask -TaskName "DailyBackup" -Action $action -Trigger $trigger',
        explanation: 'Creates a reusable, version-controlled scheduled job without clicking through GUI wizards.',
        output: 'TaskPath   TaskName      State\n--------   --------      -----\n\\          DailyBackup   Ready',
        tryable: false
      }
    ],
    related: ['start-transcript', 'start-job', 'get-executionpolicy'],
    tips: [
      'Pass `-NoProfile -NonInteractive` to `pwsh.exe` in scheduled actions so personal profile prompts never hang a background run.'
    ],
    mistakes: [
      'Forgetting `-File` before the script path in `-Argument`, causing PowerShell to hang or fail silently.'
    ],
    safetyNote: 'Creates persistent background automation on the system. Verify the script manually and test with `Start-ScheduledTask`.'
  },
  {
    id: 'measure-command',
    name: 'Measure-Command',
    verb: 'Measure',
    noun: 'Command',
    level: 'advanced',
    category: 'Performance & Debug',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Benchmarks exactly how long a command or script block takes to execute.',
    description: 'Stop guessing which approach is faster! Measure-Command wraps any script block, executes it while suppressing display noise, and returns a precise `TimeSpan` showing TotalMilliseconds, Seconds, and Ticks.',
    syntax: [
      'Measure-Command [-Expression] <scriptblock>'
    ],
    parameters: [
      { name: '-Expression', type: 'ScriptBlock', required: true, pipeline: false, description: 'Code block whose execution time you want to benchmark.' }
    ],
    examples: [
      {
        title: 'Benchmark a pipeline command',
        command: 'Measure-Command { Get-Process | Sort-Object CPU -Descending }',
        explanation: 'Outputs exact elapsed time down to fractions of a millisecond.',
        output: 'Days              : 0\nHours             : 0\nMinutes           : 0\nSeconds           : 0\nMilliseconds      : 18\nTotalMilliseconds : 18.4231',
        tryable: true
      }
    ],
    related: ['trace-command', 'measure-object', 'foreach-parallel'],
    tips: [
      'Run benchmarks twice—the first run often includes cold module loading or disk caching overhead.'
    ],
    mistakes: [
      'Forgetting that `Measure-Command` discards output from the measured script block (which actually keeps console rendering time out of the benchmark!).'
    ]
  },
  {
    id: 'trace-command',
    name: 'Trace-Command',
    verb: 'Trace',
    noun: 'Command',
    level: 'advanced',
    category: 'Performance & Debug',
    aliases: [],
    version: '5.1 & 7+',
    safety: 'safe',
    requiresAdmin: false,
    synopsis: 'Exposes PowerShell’s internal parameter binding, pipeline coercion, and type conversion engine.',
    description: 'When a pipeline mysteriously fails to bind arguments or throws a cryptic conversion error, Trace-Command lets you watch PowerShell’s exact step-by-step binding decisions in real time.',
    syntax: [
      'Trace-Command -Name <string[]> -Expression <scriptblock> [-PSHost]'
    ],
    parameters: [
      { name: '-Name', type: 'String[]', required: true, pipeline: false, description: 'Trace source—most commonly `ParameterBinding` or `TypeConversion`.' },
      { name: '-Expression', type: 'ScriptBlock', required: true, pipeline: false, description: 'Command expression to trace.' },
      { name: '-PSHost', type: 'Switch', required: false, pipeline: false, description: 'Streams debug trace messages straight to your terminal.' }
    ],
    examples: [
      {
        title: 'Watch how a pipeline binds parameters',
        command: 'Trace-Command -Name ParameterBinding -Expression { "notes.txt" | Test-Path } -PSHost',
        explanation: 'Reveals exactly how the string binds to `Test-Path -Path` by value.',
        output: 'DEBUG: ParameterBinding Information: 0 : BIND PIPELINE object to parameters: [Test-Path]\nDEBUG: ParameterBinding Information: 0 :   PIPELINE object TYPE = [System.String]\nDEBUG: ParameterBinding Information: 0 :   BIND arg [notes.txt] to parameter [Path]\nTrue',
        tryable: false
      }
    ],
    related: ['measure-command', 'get-member', 'get-help'],
    tips: [
      'Use `Get-TraceSource` to list all internal diagnostic channels available in your PowerShell session.'
    ],
    mistakes: [
      'Forgetting `-PSHost`—without a listener like `-PSHost` or `-FilePath`, no trace lines appear on screen.'
    ]
  }
];
