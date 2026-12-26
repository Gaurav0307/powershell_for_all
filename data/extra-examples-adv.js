'use strict';

module.exports = {
  // ==================== ADVANCED (18) ====================
  'get-winevent': [
    {
      title: 'Search Application events from the last 24 hours',
      command: 'Get-WinEvent -FilterHashtable @{ LogName = "Application"; StartTime = (Get-Date).AddDays(-1) } -MaxEvents 15',
      explanation: 'Combining `StartTime` with `-MaxEvents` returns fresh incidents almost instantaneously.',
      output: 'TimeCreated           Id   LevelDisplayName  Message\n-----------           --   ----------------  -------\n12/26/2026 11:05 AM   100  Information       Service initialized cleanly.',
      tryable: false
    },
    {
      title: 'List available event log channels',
      command: 'Get-WinEvent -ListLog *PowerShell*',
      explanation: 'Discovers specialized Operational logs like `Microsoft-Windows-PowerShell/Operational`.',
      output: 'LogMode   MaximumSizeInBytes  RecordCount  LogName\n-------   ------------------  -----------  -------\nCircular            15728640         4281  Windows PowerShell',
      tryable: false
    }
  ],
  'get-ciminstance': [
    {
      title: 'Check free space on local fixed drives',
      command: 'Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | Select-Object DeviceID, FreeSpace, Size',
      explanation: '`DriveType=3` filters right at the WMI/CIM engine for local hard drives only.',
      output: 'DeviceID   FreeSpace         Size\n--------   ---------         ----\nC:         184920145920      512110190592',
      tryable: false
    },
    {
      title: 'Inspect BIOS manufacturer and serial number',
      command: 'Get-CimInstance Win32_BIOS | Select-Object Manufacturer, SMBIOSBIOSVersion, SerialNumber',
      explanation: 'Handy one-liner for hardware inventory audits across fleets.',
      output: 'Manufacturer  SMBIOSBIOSVersion  SerialNumber\n------------  -----------------  ------------\nLENOVO        N3LET42W (1.22)    PF4X91AB',
      tryable: false
    }
  ],
  'invoke-command': [
    {
      title: 'Pass a local variable safely with $using:',
      command: '$svc = "Spooler"\nInvoke-Command -ComputerName web01 -ScriptBlock { Get-Service -Name $using:svc }',
      explanation: 'Local variables are invisible inside remote blocks unless prefixed with `$using:`.',
      output: 'Status   Name     DisplayName     PSComputerName\n------   ----     -----------     --------------\nRunning  Spooler  Print Spooler   web01',
      tryable: false
    },
    {
      title: 'Run a local .ps1 script file on remote servers',
      command: 'Invoke-Command -ComputerName app01, app02 -FilePath .\\healthcheck.ps1',
      explanation: '`-FilePath` streams your local script to every remote machine without copying it first.',
      output: '(Runs healthcheck.ps1 concurrently on app01 and app02.)',
      tryable: false
    }
  ],
  'enter-pssession': [
    {
      title: 'Connect to a Linux/macOS host over SSH (PS 7+)',
      command: 'Enter-PSSession -HostName linux01.local -UserName admin',
      explanation: 'Uses OpenSSH instead of WinRM for cross-platform remote PowerShell sessions.',
      output: '[linux01.local]: PS /home/admin>',
      tryable: false
    },
    {
      title: 'Exit an interactive remote session cleanly',
      command: 'Exit-PSSession',
      explanation: 'Returns your terminal prompt back to your local machine without closing the window.',
      output: 'PS C:\\Users\\Learner>',
      tryable: false
    }
  ],
  'start-job': [
    {
      title: 'Check status and retrieve output of a job',
      command: 'Get-Job | Wait-Job | Receive-Job -Keep',
      explanation: 'Adding `-Keep` lets you read job output more than once without emptying the buffer.',
      output: 'Scan complete',
      tryable: false
    },
    {
      title: 'Remove finished background jobs cleanly',
      command: 'Get-Job -State Completed | Remove-Job',
      explanation: 'Prevents old completed jobs from accumulating memory in long terminal sessions.',
      output: '(Removed completed jobs silently.)',
      tryable: false
    }
  ],
  'foreach-parallel': [
    {
      title: 'Run parallel API checks and cap concurrency',
      command: '$urls = "https://example.com", "https://httpbin.org/status/200"\n$urls | ForEach-Object -Parallel { (Invoke-WebRequest $_ -Method Head).StatusCode } -ThrottleLimit 2',
      explanation: 'Network I/O tasks run concurrently, cutting wall-clock wait time dramatically.',
      output: '200\n200',
      tryable: false
    },
    {
      title: 'Reference an outer variable inside -Parallel',
      command: '$prefix = "[OK]"\n"srv1","srv2" | ForEach-Object -Parallel { "$using:prefix $_" }',
      explanation: 'Like `Invoke-Command`, each parallel runspace requires `$using:` to read outer variables.',
      output: '[OK] srv2\n[OK] srv1',
      tryable: false
    }
  ],
  'invoke-restmethod': [
    {
      title: 'GET JSON data from a local Node.js API',
      command: 'Invoke-RestMethod -Uri "http://localhost:3000/api/health"',
      explanation: 'Automatically converts the JSON response into a PowerShell object so you can access `.status` or `.commands`.',
      output: 'status : ok\nname   : PowerShell For All\ncommands : 54',
      tryable: false
    },
    {
      title: 'Send custom Authorization bearer headers',
      command: '$headers = @{ Authorization = "Bearer $env:API_TOKEN" }\nInvoke-RestMethod -Uri "https://api.example.com/profile" -Headers $headers',
      explanation: 'Reads the secret from an environment variable rather than hardcoding tokens in scripts.',
      output: 'user : maya\nrole : admin',
      tryable: false
    }
  ],
  'invoke-webrequest': [
    {
      title: 'Download a file straight to disk with -OutFile',
      command: 'Invoke-WebRequest -Uri "https://example.com/data.json" -OutFile "data.json"',
      explanation: 'Saves the raw response body directly to disk cleanly.',
      output: '(Downloaded data.json to current directory.)',
      tryable: false
    },
    {
      title: 'Inspect HTTP response headers (like curl -I)',
      command: '(Invoke-WebRequest -Uri "http://localhost:3000/manifest.json" -Method Head).Headers',
      explanation: 'Fetches metadata headers (`Content-Type`, `Cache-Control`, `ETag`) without downloading the body.',
      output: 'Key            Value\n---            -----\nContent-Type   application/manifest+json; charset=utf-8\nCache-Control  public, max-age=3600',
      tryable: false
    }
  ],
  'test-netconnection': [
    {
      title: 'Return a simple True/False for scripts',
      command: 'Test-NetConnection -ComputerName example.com -Port 443 -InformationLevel Quiet',
      explanation: 'Great inside `if (...)` health checks before starting deployments.',
      output: 'True',
      tryable: false
    },
    {
      title: 'Trace network hops to diagnose routing issues',
      command: 'Test-NetConnection -ComputerName example.com -TraceRoute',
      explanation: 'Combines ping and `tracert` into a single structured result.',
      output: 'ComputerName : example.com\nPingSucceeded : True\nTraceRoute : {192.168.1.1, 10.0.0.1, 93.184.216.34}',
      tryable: false
    }
  ],
  'get-netipaddress': [
    {
      title: 'Filter out the loopback 127.0.0.1 address',
      command: 'Get-NetIPAddress -AddressFamily IPv4 | Where-Object IPAddress -ne "127.0.0.1"',
      explanation: 'Displays only real network adapter IPv4 addresses.',
      output: 'InterfaceAlias  IPAddress     AddressFamily  PrefixLength\n--------------  ---------     -------------  ------------\nWi-Fi           192.168.1.42  IPv4           24',
      tryable: true
    },
    {
      title: 'Check IPv6 addresses configured on your machine',
      command: 'Get-NetIPAddress -AddressFamily IPv6',
      explanation: 'Quickly lists IPv6 assignments for modern network troubleshooting.',
      output: 'InterfaceAlias  IPAddress       AddressFamily  PrefixLength\n--------------  ---------       -------------  ------------\nWi-Fi           fe80::1a2b:3c4d IPv6           64',
      tryable: true
    }
  ],
  'get-executionpolicy': [
    {
      title: 'Print the single effective execution policy',
      command: 'Get-ExecutionPolicy',
      explanation: 'Returns the policy currently enforced for your active PowerShell session.',
      output: 'RemoteSigned',
      tryable: true
    },
    {
      title: 'Check only the CurrentUser scope',
      command: 'Get-ExecutionPolicy -Scope CurrentUser',
      explanation: 'Useful for confirming your non-admin developer setting before running scripts.',
      output: 'RemoteSigned',
      tryable: false
    }
  ],
  'set-executionpolicy': [
    {
      title: 'Temporarily bypass policy for one terminal session',
      command: 'Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process',
      explanation: 'Applies only until you close this terminal window—leaves system settings untouched.',
      output: '(Execution policy set for current Process only.)',
      tryable: false
    },
    {
      title: 'Restore strict default policy for CurrentUser',
      command: 'Set-ExecutionPolicy -ExecutionPolicy Restricted -Scope CurrentUser',
      explanation: 'Re-enables script blocking when you are finished testing.',
      output: '(Execution policy restored to Restricted.)',
      tryable: false
    }
  ],
  'get-acl': [
    {
      title: 'Check who owns a file or folder',
      command: '(Get-Acl notes.txt).Owner',
      explanation: 'Quickly inspects NTFS ownership without dumping the full access table.',
      output: 'DESKTOP\\Learner',
      tryable: false
    },
    {
      title: 'Back up folder permissions to XML before edits',
      command: 'Get-Acl Projects | Export-Clixml acl-backup.xml',
      explanation: 'Saves the exact security descriptor so you can roll back safely if needed.',
      output: '(Saved acl-backup.xml.)',
      tryable: false
    }
  ],
  'get-filehash': [
    {
      title: 'Compute a stronger SHA512 checksum',
      command: 'Get-FileHash notes.txt -Algorithm SHA512',
      explanation: 'Uses 512-bit hashing for extra integrity assurance on critical artifacts.',
      output: 'Algorithm  Hash                                   Path\n---------  ----                                   ----\nSHA512     A9B2F0C8...                            C:\\Users\\Learner\\notes.txt',
      tryable: true
    },
    {
      title: 'Detect duplicate files in a folder by hash',
      command: 'Get-ChildItem -File | Get-FileHash | Group-Object Hash | Where-Object Count -gt 1',
      explanation: 'Pipes every file into `Get-FileHash`, groups identical checksums, and surfaces duplicates instantly.',
      output: '(Lists any groups of files with identical content.)',
      tryable: false
    }
  ],
  'start-transcript': [
    {
      title: 'Guarantee closing the transcript even after errors',
      command: 'try { Start-Transcript "Logs\\run.log"; Get-Date } finally { Stop-Transcript }',
      explanation: 'The `finally` block ensures the log file always flushes and closes cleanly.',
      output: 'Transcript started, output file is Logs\\run.log\n...\nTranscript stopped.',
      tryable: false
    },
    {
      title: 'Add timestamps before every logged command',
      command: 'Start-Transcript -Path "Logs\\audit.log" -IncludeInvocationHeader',
      explanation: 'Ideal for troubleshooting which exact step slowed down a deployment script.',
      output: 'Transcript started, output file is Logs\\audit.log',
      tryable: false
    }
  ],
  'register-scheduledtask': [
    {
      title: 'Schedule a task to run automatically at logon',
      command: '$act = New-ScheduledTaskAction -Execute "pwsh.exe" -Argument "-NoProfile -File C:\\Scripts\\init.ps1"\n$trg = New-ScheduledTaskTrigger -AtLogOn\nRegister-ScheduledTask -TaskName "StartupInit" -Action $act -Trigger $trg',
      explanation: 'Uses `-NoProfile` so personal prompt scripts never slow down or block background automation.',
      output: 'TaskPath   TaskName     State\n--------   --------     -----\n\\          StartupInit  Ready',
      tryable: false
    },
    {
      title: 'Inspect or remove a task you created',
      command: 'Get-ScheduledTask -TaskName "DailyBackup"',
      explanation: 'Verify task status (`Ready`, `Running`, `Disabled`) before running `Unregister-ScheduledTask`.',
      output: 'TaskPath   TaskName     State\n--------   --------     -----\n\\          DailyBackup  Ready',
      tryable: false
    }
  ],
  'measure-command': [
    {
      title: 'Benchmark filtering with -Filter vs Where-Object',
      command: 'Measure-Command { Get-ChildItem -Filter *.ps1 -Recurse }',
      explanation: 'Proves empirically why filtering left (`-Filter`) outperforms filtering right.',
      output: 'Days              : 0\nHours             : 0\nMinutes           : 0\nSeconds           : 0\nMilliseconds      : 12\nTotalMilliseconds : 12.1408',
      tryable: true
    },
    {
      title: 'Extract just the TotalMilliseconds number',
      command: '(Measure-Command { Get-Service | Where-Object Status -eq Running }).TotalMilliseconds',
      explanation: 'Handy for printing clean numeric timing metrics in performance scripts.',
      output: '14.2891',
      tryable: false
    }
  ],
  'trace-command': [
    {
      title: 'Debug type conversions when passing strings to numbers',
      command: 'Trace-Command -Name TypeConversion -Expression { [int]"42" } -PSHost',
      explanation: 'Reveals how PowerShell converts string values into typed .NET objects under the hood.',
      output: 'DEBUG: TypeConversion Information: 0 : Converting "42" to "System.Int32".\n42',
      tryable: false
    },
    {
      title: 'List all available internal trace sources',
      command: 'Get-TraceSource | Select-Object -First 5 Name, Description',
      explanation: 'Shows all diagnostic channels you can pass to `Trace-Command -Name`.',
      output: 'Name               Description\n----               -----------\nParameterBinding   Traces parameter binding logic\nTypeConversion     Traces .NET type conversions',
      tryable: false
    }
  ]
};
