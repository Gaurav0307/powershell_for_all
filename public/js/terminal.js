(function (global) {
  'use strict';

  const PROCESSES = [
    { ProcessName: 'code', Id: 11240, CPU: 142.85, WS: 485.12, PM: 412.40, NPM: 62 },
    { ProcessName: 'chrome', Id: 8432, CPU: 96.40, WS: 312.60, PM: 284.10, NPM: 48 },
    { ProcessName: 'pwsh', Id: 5120, CPU: 41.15, WS: 154.22, PM: 128.50, NPM: 35 },
    { ProcessName: 'node', Id: 3920, CPU: 12.30, WS: 56.40, PM: 42.10, NPM: 18 },
    { ProcessName: 'explorer', Id: 2248, CPU: 28.90, WS: 118.00, PM: 92.30, NPM: 41 },
    { ProcessName: 'conhost', Id: 6180, CPU: 2.15, WS: 18.40, PM: 12.20, NPM: 11 }
  ];

  const SERVICES = [
    { Status: 'Running', Name: 'AudioSrv', DisplayName: 'Windows Audio', StartType: 'Automatic', CanStop: true },
    { Status: 'Stopped', Name: 'BITS', DisplayName: 'Background Intelligent Transfer', StartType: 'Manual', CanStop: false },
    { Status: 'Running', Name: 'Dhcp', DisplayName: 'DHCP Client', StartType: 'Automatic', CanStop: true },
    { Status: 'Running', Name: 'Dnscache', DisplayName: 'DNS Client', StartType: 'Automatic', CanStop: false },
    { Status: 'Running', Name: 'Spooler', DisplayName: 'Print Spooler', StartType: 'Automatic', CanStop: true },
    { Status: 'Stopped', Name: 'wuauserv', DisplayName: 'Windows Update', StartType: 'Manual', CanStop: false },
    { Status: 'Running', Name: 'WinRM', DisplayName: 'Windows Remote Management', StartType: 'Automatic', CanStop: true },
    { Status: 'Stopped', Name: 'XboxGipSvc', DisplayName: 'Xbox Accessory Management', StartType: 'Manual', CanStop: false }
  ];

  const ALIAS_MAP = {
    ls: 'Get-ChildItem',
    dir: 'Get-ChildItem',
    gci: 'Get-ChildItem',
    cd: 'Set-Location',
    chdir: 'Set-Location',
    sl: 'Set-Location',
    pwd: 'Get-Location',
    gl: 'Get-Location',
    cat: 'Get-Content',
    type: 'Get-Content',
    gc: 'Get-Content',
    sc: 'Set-Content',
    ac: 'Add-Content',
    clc: 'Clear-Content',
    echo: 'Write-Output',
    write: 'Write-Output',
    sleep: 'Start-Sleep',
    rvpa: 'Resolve-Path',
    gdr: 'Get-PSDrive',
    diff: 'Compare-Object',
    compare: 'Compare-Object',
    tee: 'Tee-Object',
    gmo: 'Get-Module',
    ipmo: 'Import-Module',
    ni: 'New-Item',
    md: 'New-Item',
    cpi: 'Copy-Item',
    cp: 'Copy-Item',
    copy: 'Copy-Item',
    mi: 'Move-Item',
    mv: 'Move-Item',
    move: 'Move-Item',
    rni: 'Rename-Item',
    ren: 'Rename-Item',
    ri: 'Remove-Item',
    rm: 'Remove-Item',
    del: 'Remove-Item',
    cls: 'Clear-Host',
    clear: 'Clear-Host',
    ps: 'Get-Process',
    gps: 'Get-Process',
    gsv: 'Get-Service',
    gcm: 'Get-Command',
    gal: 'Get-Alias',
    gm: 'Get-Member',
    gv: 'Get-Variable',
    h: 'Get-History',
    history: 'Get-History',
    sls: 'Select-String',
    select: 'Select-Object',
    where: 'Where-Object',
    '?': 'Where-Object',
    sort: 'Sort-Object',
    group: 'Group-Object',
    measure: 'Measure-Object',
    ft: 'Format-Table',
    fl: 'Format-List',
    foreach: 'ForEach-Object',
    '%': 'ForEach-Object',
    help: 'Get-Help',
    man: 'Get-Help',
    tnc: 'Test-NetConnection',
    ipcsv: 'Import-Csv',
    epcsv: 'Export-Csv'
  };

  function createInitialFs() {
    return {
      'C:\\Users\\Learner': {
        type: 'dir',
        children: {
          Documents: {
            type: 'dir',
            children: {
              'users.csv': {
                type: 'file',
                content: 'Name,Role,Status\nAarav,Admin,Active\nMaya,Developer,Active\nSam,Analyst,Inactive'
              },
              'config.json': {
                type: 'file',
                content: '{\n  "app": "pwsh-lab",\n  "version": "2.0.0",\n  "env": "production"\n}'
              }
            }
          },
          Logs: {
            type: 'dir',
            children: {
              'app.log': {
                type: 'file',
                content: '[INFO] Server started on port 3000\n[WARN] Cache miss for /api/summary\n[ERROR] Connection timeout to replica-02\n[INFO] Health check passed'
              }
            }
          },
          Projects: {
            type: 'dir',
            children: {
              'backup.ps1': {
                type: 'file',
                content: '$date = Get-Date -Format "yyyy-MM-dd"\nWrite-Host "Running backup for $date" -ForegroundColor Cyan'
              },
              'hello.ps1': {
                type: 'file',
                content: 'Write-Host "Hello from PowerShell 7!" -ForegroundColor Green'
              }
            }
          },
          'notes.txt': {
            type: 'file',
            content: 'PowerShell Learning Checklist:\n- Practice Get-Help and Get-Command\n- Master the Object Pipeline\n- Build a daily backup script'
          },
          'cache.tmp': {
            type: 'file',
            content: 'temporary session cache'
          }
        }
      }
    };
  }

  function tokenize(str) {
    const tokens = [];
    let current = '';
    let quote = null;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (quote) {
        if (ch === quote) {
          quote = null;
        } else {
          current += ch;
        }
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (current) {
          tokens.push(current);
          current = '';
        }
      } else {
        current += ch;
      }
    }
    if (current) tokens.push(current);
    return tokens;
  }

  function splitPipeline(input) {
    const parts = [];
    let buf = '';
    let quote = null;
    let brace = 0;
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (quote) {
        buf += ch;
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
        buf += ch;
      } else if (ch === '{') {
        brace++;
        buf += ch;
      } else if (ch === '}') {
        brace = Math.max(0, brace - 1);
        buf += ch;
      } else if (ch === '|' && brace === 0) {
        parts.push(buf.trim());
        buf = '';
      } else {
        buf += ch;
      }
    }
    if (buf.trim()) parts.push(buf.trim());
    return parts;
  }

  function getCoachTip(input) {
    const lower = input.trim().toLowerCase();
    if (/^ls\s+-[la]+(\s|$)/.test(lower)) {
      return 'Coach Tip: ls is an alias for Get-ChildItem and does not accept Linux flags. Try Get-ChildItem -Force instead!';
    }
    if (/^rm\s+-rf?\b/.test(lower)) {
      return 'Coach Tip: PowerShell uses -Recurse -Force instead of -rf. Try Remove-Item <target> -Recurse -WhatIf first to preview safely!';
    }
    if (/^grep\b/.test(lower)) {
      return 'Coach Tip: PowerShell’s grep equivalent is Select-String. Try Select-String -Path Logs\\app.log -Pattern "ERROR".';
    }
    if (/^curl\b/.test(lower)) {
      return 'Coach Tip: Use Invoke-RestMethod <url> for auto-parsed JSON APIs, or Invoke-WebRequest <url> for headers & status codes.';
    }
    if (/^ipconfig\b|^ifconfig\b/.test(lower)) {
      return 'Coach Tip: Try Get-NetIPAddress -AddressFamily IPv4 for structured IP objects (Windows) or ip addr on Linux.';
    }
    if (/^ps\s+aux\b/.test(lower)) {
      return 'Coach Tip: ps maps to Get-Process. Try Get-Process | Sort-Object CPU -Descending.';
    }
    if (/^tail\s+-f\b/.test(lower)) {
      return 'Coach Tip: Use Get-Content Logs\\app.log -Tail 20 -Wait to stream new lines live.';
    }
    if (/\|\s*(where-object|where|\?)\s+\S+\s+==?\s+/i.test(input) || /^(where-object|where|\?)\s+\S+\s+==?\s+/i.test(input)) {
      return 'Coach Tip: Single = assigns variables! In PowerShell comparisons, use -eq (equal), -ne, -gt, -lt, -like, or -match.';
    }
    if (/\|\s*(where-object|where|\?)\s+\S+\s+[<>]=?\s+/i.test(input) || /^(where-object|where|\?)\s+\S+\s+[<>]=?\s+/i.test(input)) {
      return 'Coach Tip: > and < are redirection operators in PowerShell. Use -gt, -ge, -lt, or -le inside Where-Object.';
    }
    return '';
  }

  function pseudoSha256(text) {
    let h1 = 0xdeadbeef ^ text.length;
    let h2 = 0x41c6ce57 ^ text.length;
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    const base = (
      (h1 >>> 0).toString(16).padStart(8, '0') +
      (h2 >>> 0).toString(16).padStart(8, '0') +
      ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0') +
      ((h1 + h2) >>> 0).toString(16).padStart(8, '0')
    );
    return (base + base.split('').reverse().join('')).toUpperCase().slice(0, 64);
  }

  function pad(val, width, rightAlign = false) {
    const s = String(val ?? '');
    if (s.length >= width) return s;
    return rightAlign ? ' '.repeat(width - s.length) + s : s + ' '.repeat(width - s.length);
  }

  function formatObjectsAsTable(items, columns) {
    if (!items || items.length === 0) return '';
    if (typeof items[0] === 'string' || typeof items[0] === 'number') {
      return items.join('\n');
    }
    const cols = columns && columns.length ? columns : Object.keys(items[0]).filter((k) => !k.startsWith('__'));
    const widths = cols.map((c) => Math.max(c.length, ...items.map((row) => String(row[c] ?? '').length)));
    const header = cols.map((c, i) => pad(c, widths[i])).join('  ');
    const rule = cols.map((c, i) => '-'.repeat(Math.max(c.length, widths[i]))).join('  ');
    const rows = items.map((row) => cols.map((c, i) => pad(row[c] ?? '', widths[i])).join('  '));
    return [header, rule, ...rows].join('\n');
  }

  function formatObjectsAsList(items) {
    if (!items || items.length === 0) return '';
    return items
      .map((item) => {
        if (typeof item !== 'object' || item === null) return String(item);
        const keys = Object.keys(item).filter((k) => !k.startsWith('__'));
        const maxLen = Math.max(...keys.map((k) => k.length), 1);
        return keys.map((k) => `${pad(k, maxLen)} : ${item[k] ?? ''}`).join('\n');
      })
      .join('\n\n');
  }

  function getValueCI(obj, key) {
    if (!obj || typeof obj !== 'object') return undefined;
    const target = key.toLowerCase();
    const match = Object.keys(obj).find((k) => k.toLowerCase() === target);
    return match ? obj[match] : undefined;
  }

  function parseByteLiteral(raw) {
    if (typeof raw !== 'string') return Number(raw);
    const m = raw.trim().match(/^(\d+(?:\.\d+)?)(kb|mb|gb|tb)?$/i);
    if (!m) return Number(raw);
    const n = Number(m[1]);
    const unit = (m[2] || '').toLowerCase();
    if (unit === 'kb') return n * 1024;
    if (unit === 'mb') return n * 1024 * 1024;
    if (unit === 'gb') return n * 1024 * 1024 * 1024;
    if (unit === 'tb') return n * 1024 * 1024 * 1024 * 1024;
    return n;
  }

  function evaluateComparison(left, op, rightRaw) {
    const right = typeof rightRaw === 'string' ? rightRaw.replace(/^["']|["']$/g, '') : rightRaw;
    const opL = (op || '-eq').toLowerCase();
    const strL = String(left ?? '');
    const strR = String(right ?? '');
    const numL = Number(left);
    const numR = parseByteLiteral(strR);

    switch (opL) {
      case '-eq': return strL.toLowerCase() === strR.toLowerCase();
      case '-ne': return strL.toLowerCase() !== strR.toLowerCase();
      case '-gt': return !isNaN(numL) && !isNaN(numR) ? numL > numR : strL > strR;
      case '-ge': return !isNaN(numL) && !isNaN(numR) ? numL >= numR : strL >= strR;
      case '-lt': return !isNaN(numL) && !isNaN(numR) ? numL < numR : strL < strR;
      case '-le': return !isNaN(numL) && !isNaN(numR) ? numL <= numR : strL <= strR;
      case '-like': {
        const rx = new RegExp('^' + strR.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
        return rx.test(strL);
      }
      case '-notlike': {
        const rx = new RegExp('^' + strR.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
        return !rx.test(strL);
      }
      case '-match': {
        try {
          return new RegExp(strR, 'i').test(strL);
        } catch {
          return false;
        }
      }
      default:
        return false;
    }
  }

  function createLabEngine(getCommands) {
    let fsRoot = createInitialFs();
    let cwd = 'C:\\Users\\Learner';
    let variables = {
      PSVersionTable: [{ Name: 'PSVersion', Value: '7.4.6' }, { Name: 'PSEdition', Value: 'Core' }],
      HOME: ['C:\\Users\\Learner']
    };
    let historyLog = [];

    function reset() {
      fsRoot = createInitialFs();
      cwd = 'C:\\Users\\Learner';
      variables = {
        PSVersionTable: [{ Name: 'PSVersion', Value: '7.4.6' }, { Name: 'PSEdition', Value: 'Core' }],
        HOME: ['C:\\Users\\Learner']
      };
      historyLog = [];
    }

    function getPrompt() {
      return `PS ${cwd}>`;
    }

    function resolveNode(rawPath) {
      const rootKey = 'C:\\Users\\Learner';
      const cleaned = (rawPath || '').replace(/\//g, '\\').replace(/^["']|["']$/g, '').trim();
      let absParts;

      if (!cleaned || cleaned === '.') {
        absParts = cwd.split('\\');
      } else if (cleaned === '~') {
        absParts = rootKey.split('\\');
      } else if (/^[a-zA-Z]:\\/.test(cleaned)) {
        absParts = cleaned.split('\\').filter(Boolean);
      } else {
        absParts = cwd.split('\\').concat(cleaned.split('\\').filter(Boolean));
      }

      const stack = [];
      for (const seg of absParts) {
        if (seg === '.') continue;
        if (seg === '..') {
          if (stack.length > 3) stack.pop();
        } else {
          stack.push(seg);
        }
      }

      const rootParts = rootKey.split('\\');
      if (stack.length < rootParts.length) {
        return { path: rootKey, node: fsRoot[rootKey], parent: null, name: 'Learner' };
      }

      let cur = fsRoot[rootKey];
      let parent = null;
      let curName = 'Learner';

      for (let i = rootParts.length; i < stack.length; i++) {
        const part = stack[i];
        if (!cur || cur.type !== 'dir' || !cur.children) return { path: stack.join('\\'), node: null, parent: null, name: part };
        const actualKey = Object.keys(cur.children).find((k) => k.toLowerCase() === part.toLowerCase());
        if (!actualKey) {
          // Only report parent when the missing segment is the final leaf (prevents creating wrong parent folders)
          const isLast = i === stack.length - 1;
          return { path: stack.join('\\'), node: null, parent: isLast ? cur : null, name: part };
        }
        parent = cur;
        curName = actualKey;
        cur = cur.children[actualKey];
        stack[i] = actualKey;
      }

      return { path: stack.join('\\'), node: cur, parent, name: curName };
    }

    function listDir(node, dirPath, recurse = false, filter = '') {
      const results = [];
      if (!node || node.type !== 'dir') return results;
      const rx = filter
        ? new RegExp('^' + filter.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i')
        : null;

      for (const [name, entry] of Object.entries(node.children)) {
        const full = `${dirPath}\\${name}`;
        if (!rx || rx.test(name)) {
          results.push({
            Mode: entry.type === 'dir' ? 'd----' : '-a---',
            LastWriteTime: '12/26/2026 11:20 AM',
            Length: entry.type === 'file' ? entry.content.length : '',
            Name: name,
            Extension: entry.type === 'file' && name.includes('.') ? '.' + name.split('.').pop() : '',
            FullName: full,
            __isDir: entry.type === 'dir'
          });
        }
        if (recurse && entry.type === 'dir') {
          results.push(...listDir(entry, full, true, filter));
        }
      }
      return results;
    }

    function getParam(tokens, names) {
      const lowerNames = names.map((n) => n.toLowerCase());
      for (let i = 1; i < tokens.length; i++) {
        if (lowerNames.includes(tokens[i].toLowerCase()) && i + 1 < tokens.length) {
          return tokens[i + 1];
        }
      }
      return null;
    }

    function hasSwitch(tokens, name) {
      return tokens.some((t) => t.toLowerCase() === name.toLowerCase());
    }

    function getPositional(tokens) {
      const valueFlags = new Set([
        '-path', '-literalpath', '-pathtype', '-destination', '-newname',
        '-filter', '-pattern', '-name', '-noun', '-verb', '-definition',
        '-itemtype', '-value', '-format', '-algorithm', '-computername',
        '-port', '-first', '-last', '-tail', '-totalcount', '-membertype',
        '-property', '-expandproperty', '-delimiter', '-foregroundcolor',
        '-addressfamily', '-minimum', '-maximum', '-count', '-psprovider'
      ]);
      const pos = [];
      for (let i = 1; i < tokens.length; i++) {
        const t = tokens[i];
        if (t.startsWith('-')) {
          if (valueFlags.has(t.toLowerCase())) i++;
          continue;
        }
        pos.push(t);
      }
      return pos;
    }

    function getVarCI(name) {
      const key = Object.keys(variables).find((k) => k.toLowerCase() === name.toLowerCase());
      return key ? variables[key] : undefined;
    }

    function executePipeline(input) {
      const stages = splitPipeline(input);
      let data = null;
      let isRawText = false;
      let listFormat = false;
      let tableColumns = null;
      let lastRawOutput = null;

      for (let s = 0; s < stages.length; s++) {
        const stage = stages[s];

        // Variable reference at start of pipeline: $procs | ...
        if (s === 0 && /^\$[a-zA-Z_][a-zA-Z0-9_]*$/.test(stage)) {
          const vName = stage.slice(1);
          const stored = getVarCI(vName);
          if (stored === undefined) {
            return { type: 'ok', text: '', data: [] };
          }
          if (Array.isArray(stored)) {
            data = stored;
            if (typeof stored[0] === 'string' || typeof stored[0] === 'number') {
              lastRawOutput = stored.join('\n');
              isRawText = true;
            }
          } else {
            data = [stored];
            lastRawOutput = String(stored);
            isRawText = true;
          }
          continue;
        }

        // Literal string or number at start: "hello"
        if (s === 0 && ((stage.startsWith('"') && stage.endsWith('"')) || (stage.startsWith("'") && stage.endsWith("'")))) {
          const strVal = stage.slice(1, -1);
          data = [strVal];
          lastRawOutput = strVal;
          isRawText = true;
          continue;
        }
        if (s === 0 && /^-?\d+(\.\d+)?$/.test(stage)) {
          const numVal = Number(stage);
          data = [numVal];
          lastRawOutput = String(numVal);
          isRawText = true;
          continue;
        }

        // Support hashtable literal piped directly: @{ a = 1 } | ConvertTo-Json
        if (stage.startsWith('@{') && s === 0) {
          const inner = stage.slice(2, -1);
          const obj = {};
          inner.split(';').forEach((pair) => {
            const idx = pair.indexOf('=');
            if (idx > 0) {
              const k = pair.slice(0, idx).trim();
              let v = pair.slice(idx + 1).trim();
              if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
                v = v.slice(1, -1);
              } else if (v === '$true') v = true;
              else if (v === '$false') v = false;
              else if (!isNaN(Number(v))) v = Number(v);
              obj[k] = v;
            }
          });
          data = [obj];
          continue;
        }

        const tokens = tokenize(stage);
        const rawCmd = tokens[0] || '';
        const cmd = (ALIAS_MAP[rawCmd.toLowerCase()] || rawCmd).toLowerCase();
        const pos = getPositional(tokens);

        if (cmd === 'clear-host') {
          return { type: 'clear', text: '', data: null };
        }

        if (cmd === 'clear-content') {
          const target = getParam(tokens, ['-Path']) || pos[0];
          if (!target) return { type: 'error', text: 'Clear-Content: Specify a file path.' };
          const resolved = resolveNode(target);
          if (!resolved.node || resolved.node.type !== 'file') {
            return { type: 'error', text: `Clear-Content: Cannot find file '${target}'.` };
          }
          if (hasSwitch(tokens, '-WhatIf')) {
            return { type: 'info', text: `What if: Performing the operation "Clear Content" on target "${resolved.path}".` };
          }
          resolved.node.content = '';
          return { type: 'ok', text: `(Cleared contents of ${resolved.name})`, data: null };
        } else if (cmd === 'get-random') {
          const count = Number(getParam(tokens, ['-Count'])) || 1;
          if (Array.isArray(data) && data.length > 0) {
            const shuffled = [...data].sort(() => Math.random() - 0.5);
            data = shuffled.slice(0, count);
            isRawText = false;
            lastRawOutput = null;
          } else {
            const minVal = getParam(tokens, ['-Minimum']);
            const maxVal = getParam(tokens, ['-Maximum']);
            const min = minVal !== null ? Number(minVal) : 0;
            const max = maxVal !== null ? Number(maxVal) : (pos[0] !== undefined ? Number(pos[0]) : 100);
            const val = Math.floor(Math.random() * Math.max(1, max - min)) + min;
            lastRawOutput = String(val);
            data = [val];
            isRawText = true;
          }
        } else if (cmd === 'join-path') {
          const base = (getParam(tokens, ['-Path']) || pos[0] || '').replace(/[\\/]+$/, '');
          const child = (pos[1] || '').replace(/^[\\/]+/, '');
          lastRawOutput = base && child ? `${base}\\${child}` : base || child;
          data = [lastRawOutput];
          isRawText = true;
        } else if (cmd === 'split-path') {
          const p = (getParam(tokens, ['-Path']) || pos[0] || '').replace(/\//g, '\\').replace(/\\+$/, '');
          const sep = p.lastIndexOf('\\');
          if (hasSwitch(tokens, '-Leaf')) {
            lastRawOutput = sep >= 0 ? p.slice(sep + 1) : p;
          } else if (hasSwitch(tokens, '-Extension')) {
            const leaf = sep >= 0 ? p.slice(sep + 1) : p;
            const dot = leaf.lastIndexOf('.');
            lastRawOutput = dot > 0 ? leaf.slice(dot) : '';
          } else if (hasSwitch(tokens, '-LeafBase')) {
            const leaf = sep >= 0 ? p.slice(sep + 1) : p;
            const dot = leaf.lastIndexOf('.');
            lastRawOutput = dot > 0 ? leaf.slice(0, dot) : leaf;
          } else {
            lastRawOutput = sep >= 0 ? p.slice(0, sep) : '';
          }
          data = [lastRawOutput];
          isRawText = true;
        } else if (cmd === 'resolve-path') {
          const target = getParam(tokens, ['-Path']) || pos[0] || '.';
          if (target.includes('*')) {
            const norm = target.replace(/\//g, '\\');
            const sep = norm.lastIndexOf('\\');
            const dirPart = sep >= 0 ? norm.slice(0, sep) : '.';
            const pat = sep >= 0 ? norm.slice(sep + 1) : norm;
            const dNode = resolveNode(dirPart);
            if (!dNode.node) return { type: 'error', text: `Resolve-Path: Cannot find path '${target}'.` };
            const items = listDir(dNode.node, dNode.path, false, pat);
            data = items.map((i) => ({ Path: i.FullName }));
            tableColumns = ['Path'];
          } else {
            const resolved = resolveNode(target);
            if (!resolved.node) return { type: 'error', text: `Resolve-Path: Cannot find path '${target}'.` };
            data = [{ Path: resolved.path }];
            tableColumns = ['Path'];
          }
        } else if (cmd === 'get-psdrive') {
          const prov = (getParam(tokens, ['-PSProvider']) || '').toLowerCase();
          const drives = [
            { Name: 'C', 'Used (GB)': 128.4, 'Free (GB)': 348.2, Provider: 'FileSystem', Root: 'C:\\' },
            { Name: 'Env', 'Used (GB)': '', 'Free (GB)': '', Provider: 'Environment', Root: '' },
            { Name: 'Alias', 'Used (GB)': '', 'Free (GB)': '', Provider: 'Alias', Root: '' },
            { Name: 'Variable', 'Used (GB)': '', 'Free (GB)': '', Provider: 'Variable', Root: '' }
          ];
          data = prov ? drives.filter((dr) => dr.Provider.toLowerCase() === prov) : drives;
          tableColumns = ['Name', 'Used (GB)', 'Free (GB)', 'Provider', 'Root'];
        } else if (cmd === 'get-history') {
          data = historyLog.map((cmdLine, i) => ({ Id: i + 1, CommandLine: cmdLine }));
          tableColumns = ['Id', 'CommandLine'];
        } else if (cmd === 'get-variable') {
          const targetName = (getParam(tokens, ['-Name']) || pos[0] || '').toLowerCase();
          data = Object.entries(variables)
            .filter(([k]) => !targetName || k.toLowerCase().includes(targetName))
            .map(([k, v]) => ({
              Name: k,
              Value: Array.isArray(v) ? (v.length === 1 ? String(v[0]) : `[${v.length} items]`) : String(v)
            }));
          tableColumns = ['Name', 'Value'];
        } else if (cmd === 'get-location') {
          data = [{ Path: cwd }];
        } else if (cmd === 'set-location') {
          const target = getParam(tokens, ['-Path', '-LiteralPath']) || pos[0] || '~';
          const resolved = resolveNode(target);
          if (!resolved.node || resolved.node.type !== 'dir') {
            return { type: 'error', text: `Set-Location: Cannot find path '${target}' because it does not exist.` };
          }
          cwd = resolved.path;
          return { type: 'ok', text: '', data: null };
        } else if (cmd === 'get-childitem') {
          let pathArg = getParam(tokens, ['-Path', '-LiteralPath']) || pos[0] || '.';
          let filter = getParam(tokens, ['-Filter']) || '';
          const recurse = hasSwitch(tokens, '-Recurse');
          const onlyFile = hasSwitch(tokens, '-File');
          const onlyDir = hasSwitch(tokens, '-Directory');

          // Handle wildcard patterns passed positionally (e.g. Get-ChildItem *.ps1 -Recurse)
          if (!filter && (pathArg.includes('*') || pathArg.includes('?'))) {
            const norm = pathArg.replace(/\//g, '\\');
            const sep = norm.lastIndexOf('\\');
            if (sep >= 0) {
              filter = norm.slice(sep + 1);
              pathArg = norm.slice(0, sep) || '.';
            } else {
              filter = norm;
              pathArg = '.';
            }
          }

          const resolved = resolveNode(pathArg);
          if (!resolved.node) {
            return { type: 'error', text: `Get-ChildItem: Cannot find path '${pathArg}'.` };
          }
          let items = listDir(resolved.node, resolved.path, recurse, filter);
          if (onlyFile) items = items.filter((i) => !i.__isDir);
          if (onlyDir) items = items.filter((i) => i.__isDir);
          data = items;
          tableColumns = ['Mode', 'LastWriteTime', 'Length', 'Name'];
        } else if (cmd === 'test-path') {
          const target = getParam(tokens, ['-Path']) || pos[0] || (typeof data?.[0] === 'string' ? data[0] : '');
          const resolved = resolveNode(target);
          const pathType = (getParam(tokens, ['-PathType']) || 'any').toLowerCase();
          let exists = Boolean(resolved.node);
          if (exists && pathType === 'leaf') exists = resolved.node.type === 'file';
          if (exists && pathType === 'container') exists = resolved.node.type === 'dir';
          lastRawOutput = exists ? 'True' : 'False';
          data = [exists];
          isRawText = true;
        } else if (cmd === 'get-content') {
          const target = getParam(tokens, ['-Path']) || pos[0];
          if (!target) return { type: 'error', text: 'Get-Content: Please supply a file path (e.g., notes.txt).' };
          const resolved = resolveNode(target);
          if (!resolved.node || resolved.node.type !== 'file') {
            return { type: 'error', text: `Get-Content: Cannot find file '${target}'.` };
          }
          const raw = hasSwitch(tokens, '-Raw');
          const tail = Number(getParam(tokens, ['-Tail']));
          const lines = resolved.node.content.split('\n');
          if (raw) {
            lastRawOutput = resolved.node.content;
            data = [resolved.node.content];
            isRawText = true;
          } else {
            const outLines = tail > 0 ? lines.slice(-tail) : lines;
            data = outLines;
            lastRawOutput = outLines.join('\n');
            isRawText = true;
          }
        } else if (cmd === 'new-item') {
          const target = getParam(tokens, ['-Path']) || pos[0];
          const itemType = (getParam(tokens, ['-ItemType']) || 'File').toLowerCase();
          const val = getParam(tokens, ['-Value']) || '';
          if (!target) return { type: 'error', text: 'New-Item: Missing -Path argument.' };
          const resolved = resolveNode(target);
          if (!resolved.parent || resolved.parent.type !== 'dir') {
            return { type: 'error', text: `New-Item: Parent directory for '${target}' does not exist.` };
          }
          resolved.parent.children[resolved.name] = itemType.startsWith('dir')
            ? { type: 'dir', children: {} }
            : { type: 'file', content: val };
          data = [{
            Mode: itemType.startsWith('dir') ? 'd----' : '-a---',
            LastWriteTime: '12/26/2026 11:30 AM',
            Length: itemType.startsWith('dir') ? '' : val.length,
            Name: resolved.name
          }];
          tableColumns = ['Mode', 'LastWriteTime', 'Length', 'Name'];
        } else if (cmd === 'set-content') {
          const target = getParam(tokens, ['-Path']) || pos[0];
          const val = getParam(tokens, ['-Value']) ?? pos[1] ?? '';
          const resolved = resolveNode(target);
          if (!resolved.parent) return { type: 'error', text: `Set-Content: Invalid path '${target}'.` };
          resolved.parent.children[resolved.name] = { type: 'file', content: val };
          return { type: 'ok', text: `(Updated ${resolved.name})`, data: null };
        } else if (cmd === 'add-content') {
          const target = getParam(tokens, ['-Path']) || pos[0];
          const val = getParam(tokens, ['-Value']) ?? pos[1] ?? '';
          const resolved = resolveNode(target);
          if (!resolved.parent) return { type: 'error', text: `Add-Content: Invalid path '${target}'.` };
          if (!resolved.node) {
            resolved.parent.children[resolved.name] = { type: 'file', content: val };
          } else {
            resolved.node.content += '\n' + val;
          }
          return { type: 'ok', text: `(Appended to ${resolved.name})`, data: null };
        } else if (cmd === 'copy-item') {
          const src = getParam(tokens, ['-Path']) || pos[0];
          const dst = getParam(tokens, ['-Destination']) || pos[1];
          if (!src || !dst) return { type: 'error', text: 'Copy-Item: Specify source and -Destination.' };
          const sNode = resolveNode(src);
          const dNode = resolveNode(dst);
          if (!sNode.node) return { type: 'error', text: `Copy-Item: Cannot find '${src}'.` };
          if (!dNode.parent) return { type: 'error', text: `Copy-Item: Invalid destination '${dst}'.` };
          if (hasSwitch(tokens, '-WhatIf')) {
            return { type: 'info', text: `What if: Performing the operation "Copy File" on target "${sNode.path} -> ${dNode.path}".` };
          }
          dNode.parent.children[dNode.name] = JSON.parse(JSON.stringify(sNode.node));
          return { type: 'ok', text: `(Copied ${sNode.name} -> ${dNode.name})`, data: null };
        } else if (cmd === 'move-item') {
          const src = getParam(tokens, ['-Path']) || pos[0];
          const dst = getParam(tokens, ['-Destination']) || pos[1];
          if (!src || !dst) return { type: 'error', text: 'Move-Item: Specify source and -Destination.' };
          const sNode = resolveNode(src);
          if (!sNode.node || !sNode.parent) return { type: 'error', text: `Move-Item: Cannot find '${src}'.` };
          const dNode = resolveNode(dst);
          if (hasSwitch(tokens, '-WhatIf')) {
            return { type: 'info', text: `What if: Performing the operation "Move Item" on target "${sNode.path} -> ${dNode.path}".` };
          }
          if (dNode.node && dNode.node.type === 'dir') {
            dNode.node.children[sNode.name] = sNode.node;
          } else if (dNode.parent) {
            dNode.parent.children[dNode.name] = sNode.node;
          } else {
            return { type: 'error', text: `Move-Item: Invalid destination '${dst}'.` };
          }
          delete sNode.parent.children[sNode.name];
          return { type: 'ok', text: `(Moved ${sNode.name} -> ${dst})`, data: null };
        } else if (cmd === 'rename-item') {
          const src = getParam(tokens, ['-Path']) || pos[0];
          const newName = getParam(tokens, ['-NewName']) || pos[1];
          if (!src || !newName) return { type: 'error', text: 'Rename-Item: Specify -Path and -NewName.' };
          const sNode = resolveNode(src);
          if (!sNode.node || !sNode.parent) return { type: 'error', text: `Rename-Item: Cannot find '${src}'.` };
          if (hasSwitch(tokens, '-WhatIf')) {
            return { type: 'info', text: `What if: Performing the operation "Rename Item" on target "${sNode.name} -> ${newName}".` };
          }
          sNode.parent.children[newName] = sNode.node;
          delete sNode.parent.children[sNode.name];
          return { type: 'ok', text: `(Renamed ${sNode.name} -> ${newName})`, data: null };
        } else if (cmd === 'remove-item') {
          const target = getParam(tokens, ['-Path']) || pos[0];
          const whatIf = hasSwitch(tokens, '-WhatIf');
          if (!target) return { type: 'error', text: 'Remove-Item: Specify a file or folder path.' };
          if (target.includes('*')) {
            const cur = resolveNode('.').node;
            const rx = new RegExp('^' + target.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$', 'i');
            const matches = Object.keys(cur.children).filter((n) => rx.test(n));
            if (matches.length === 0) return { type: 'error', text: `Remove-Item: No items matched '${target}'.` };
            if (whatIf) {
              return {
                type: 'info',
                text: matches.map((m) => `What if: Performing the operation "Remove File" on target "${cwd}\\${m}".`).join('\n')
              };
            }
            matches.forEach((m) => delete cur.children[m]);
            return { type: 'ok', text: `(Removed ${matches.length} item(s))`, data: null };
          }
          const resolved = resolveNode(target);
          if (!resolved.node || !resolved.parent) {
            return { type: 'error', text: `Remove-Item: Cannot find '${target}'.` };
          }
          if (whatIf) {
            return { type: 'info', text: `What if: Performing the operation "Remove File" on target "${resolved.path}".` };
          }
          delete resolved.parent.children[resolved.name];
          return { type: 'ok', text: `(Removed ${resolved.name})`, data: null };
        } else if (cmd === 'export-csv') {
          const target = getParam(tokens, ['-Path']) || pos[0];
          if (!target) return { type: 'error', text: 'Export-Csv: Specify a destination -Path.' };
          if (!Array.isArray(data) || !data.length || typeof data[0] !== 'object') {
            return { type: 'error', text: 'Export-Csv: Pipe structured objects into Export-Csv.' };
          }
          const resolved = resolveNode(target);
          if (!resolved.parent) return { type: 'error', text: `Export-Csv: Invalid path '${target}'.` };
          const headers = Object.keys(data[0]).filter((k) => !k.startsWith('__'));
          const csvLines = [
            headers.join(','),
            ...data.map((row) => headers.map((h) => String(row[h] ?? '').replace(/,/g, ';')).join(','))
          ];
          resolved.parent.children[resolved.name] = { type: 'file', content: csvLines.join('\n') };
          return { type: 'ok', text: `(Exported ${data.length} row(s) to ${resolved.name})`, data: null };
        } else if (cmd === 'get-process') {
          const nameArg = (getParam(tokens, ['-Name']) || pos[0] || '').toLowerCase();
          data = PROCESSES.filter((p) => !nameArg || p.ProcessName.toLowerCase().includes(nameArg.replace(/\*/g, '')));
          tableColumns = ['NPM', 'PM', 'WS', 'CPU', 'Id', 'ProcessName'];
        } else if (cmd === 'get-service') {
          const nameArg = (getParam(tokens, ['-Name']) || pos[0] || '').toLowerCase();
          data = SERVICES.filter((sv) => !nameArg || sv.Name.toLowerCase().includes(nameArg.replace(/\*/g, '')));
          tableColumns = ['Status', 'Name', 'DisplayName'];
        } else if (cmd === 'get-date') {
          const fmt = getParam(tokens, ['-Format']);
          const now = new Date();
          if (fmt) {
            const yyyy = now.getFullYear();
            const MM = String(now.getMonth() + 1).padStart(2, '0');
            const dd = String(now.getDate()).padStart(2, '0');
            const HH = String(now.getHours()).padStart(2, '0');
            const mm = String(now.getMinutes()).padStart(2, '0');
            const ss = String(now.getSeconds()).padStart(2, '0');
            lastRawOutput = fmt
              .replace(/yyyy/g, yyyy)
              .replace(/MM/g, MM)
              .replace(/dd/g, dd)
              .replace(/HH/g, HH)
              .replace(/mm/g, mm)
              .replace(/ss/g, ss);
            data = [lastRawOutput];
            isRawText = true;
          } else {
            lastRawOutput = now.toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
            data = [{
              DateTime: lastRawOutput,
              Year: now.getFullYear(),
              Month: now.getMonth() + 1,
              Day: now.getDate(),
              DayOfWeek: now.toLocaleDateString('en-US', { weekday: 'long' }),
              Hour: now.getHours(),
              Minute: now.getMinutes(),
              __typeName: 'System.DateTime'
            }];
            isRawText = true;
          }
        } else if (cmd === 'write-host') {
          const text = pos.join(' ').replace(/\$([a-zA-Z_][a-zA-Z0-9_]*)/g, (_, vn) => {
            const val = getVarCI(vn);
            return val === undefined ? `$${vn}` : (Array.isArray(val) ? val.join(' ') : String(val));
          });
          return { type: 'ok', text: text || '', data: null };
        } else if (cmd === 'get-alias') {
          const nameArg = (getParam(tokens, ['-Name']) || pos[0] || '').toLowerCase();
          const defArg = (getParam(tokens, ['-Definition']) || '').toLowerCase();
          const rows = Object.entries(ALIAS_MAP)
            .filter(([a, d]) => (!nameArg || a === nameArg) && (!defArg || d.toLowerCase() === defArg))
            .slice(0, 14)
            .map(([a, d]) => ({ CommandType: 'Alias', Name: `${a} -> ${d}` }));
          if (rows.length === 0) return { type: 'error', text: 'Get-Alias: No matching alias found.' };
          data = rows;
          tableColumns = ['CommandType', 'Name'];
        } else if (cmd === 'get-command') {
          const all = getCommands ? getCommands() : [];
          const noun = (getParam(tokens, ['-Noun']) || '').toLowerCase();
          const verb = (getParam(tokens, ['-Verb']) || '').toLowerCase();
          const namePat = (getParam(tokens, ['-Name']) || pos[0] || '').toLowerCase();
          const rx = namePat ? new RegExp('^' + namePat.replace(/\*/g, '.*') + '$', 'i') : null;
          const matched = all.filter((c) => {
            if (noun && c.noun.toLowerCase() !== noun) return false;
            if (verb && c.verb.toLowerCase() !== verb) return false;
            if (rx && !rx.test(c.name)) return false;
            return true;
          }).slice(0, 15);
          data = matched.map((c) => ({ CommandType: 'Cmdlet', Name: c.name, Level: c.level, Category: c.category }));
          tableColumns = ['CommandType', 'Name', 'Level', 'Category'];
        } else if (cmd === 'get-help') {
          const target = (getParam(tokens, ['-Name']) || pos[0] || '').toLowerCase();
          if (!target) {
            return {
              type: 'info',
              text: 'Available sandbox commands:\n  Get-ChildItem (ls), Set-Location (cd), Get-Location (pwd), Test-Path\n  Get-Content (cat), New-Item, Copy-Item, Move-Item, Rename-Item, Remove-Item (-WhatIf)\n  Get-Command, Get-Alias, Get-Help, Get-History, Get-Variable, Get-Date, Write-Host, Clear-Host\n  Get-Process, Get-Service, Select-String, Import-Csv, Export-Csv, ConvertFrom-Json, ConvertTo-Json\n  Get-Member, Where-Object ({ $_... }), Sort-Object, Select-Object, Group-Object, Measure-Object\n  ForEach-Object ({ $_.Prop }), Format-Table, Format-List\n  Get-FileHash, Get-ExecutionPolicy -List, Test-NetConnection, Get-NetIPAddress, Measure-Command\n  Variables: $procs = Get-Process | Sort-Object CPU -Descending'
            };
          }
          const all = getCommands ? getCommands() : [];
          const found = all.find((c) => c.name.toLowerCase() === target || c.aliases.some((a) => a.toLowerCase() === target));
          if (!found) return { type: 'error', text: `Get-Help: Could not find '${target}' in library.` };
          const exText = found.examples.map((e, i) => `  Example ${i + 1}: ${e.title}\n    ${e.command}`).join('\n\n');
          return {
            type: 'info',
            text: `NAME\n    ${found.name}\n\nSYNOPSIS\n    ${found.synopsis}\n\nSYNTAX\n    ${found.syntax[0]}\n\nEXAMPLES\n${exText}`
          };
        } else if (cmd === 'select-string') {
          const pathArg = getParam(tokens, ['-Path']) || pos[1] || '';
          const pattern = getParam(tokens, ['-Pattern']) || pos[0] || '';
          const resolved = resolveNode(pathArg);
          if (!resolved.node || resolved.node.type !== 'file') {
            return { type: 'error', text: `Select-String: Cannot find file '${pathArg}'.` };
          }
          const rx = new RegExp(pattern, 'i');
          const matches = [];
          resolved.node.content.split('\n').forEach((line, idx) => {
            if (rx.test(line)) matches.push(`${pathArg}:${idx + 1}:${line}`);
          });
          lastRawOutput = matches.length ? matches.join('\n') : '(No matches found.)';
          data = matches;
          isRawText = true;
        } else if (cmd === 'import-csv') {
          const pathArg = getParam(tokens, ['-Path']) || pos[0];
          const resolved = resolveNode(pathArg);
          if (!resolved.node || resolved.node.type !== 'file') {
            return { type: 'error', text: `Import-Csv: Cannot find CSV file '${pathArg}'.` };
          }
          const lines = resolved.node.content.trim().split('\n');
          const headers = lines[0].split(',');
          data = lines.slice(1).map((line) => {
            const vals = line.split(',');
            const obj = {};
            headers.forEach((h, i) => (obj[h.trim()] = (vals[i] || '').trim()));
            return obj;
          });
          tableColumns = headers.map((h) => h.trim());
        } else if (cmd === 'convertfrom-json') {
          const text = typeof lastRawOutput === 'string' ? lastRawOutput : (pos[0] || '');
          const parsed = JSON.parse(text);
          data = Array.isArray(parsed) ? parsed : [parsed];
          isRawText = false;
          lastRawOutput = null;
        } else if (cmd === 'convertto-json') {
          const payload = data && data.length === 1 ? data[0] : data;
          lastRawOutput = JSON.stringify(payload, null, 2);
          isRawText = true;
        } else if (cmd === 'get-filehash') {
          const pathArg = getParam(tokens, ['-Path']) || pos[0];
          const algo = (getParam(tokens, ['-Algorithm']) || 'SHA256').toUpperCase();
          const resolved = resolveNode(pathArg);
          if (!resolved.node || resolved.node.type !== 'file') {
            return { type: 'error', text: `Get-FileHash: Cannot find file '${pathArg}'.` };
          }
          data = [{
            Algorithm: algo,
            Hash: pseudoSha256(resolved.node.content),
            Path: resolved.path
          }];
          tableColumns = ['Algorithm', 'Hash', 'Path'];
        } else if (cmd === 'get-executionpolicy') {
          if (hasSwitch(tokens, '-List')) {
            data = [
              { Scope: 'MachinePolicy', ExecutionPolicy: 'Undefined' },
              { Scope: 'UserPolicy', ExecutionPolicy: 'Undefined' },
              { Scope: 'Process', ExecutionPolicy: 'Undefined' },
              { Scope: 'CurrentUser', ExecutionPolicy: 'RemoteSigned' },
              { Scope: 'LocalMachine', ExecutionPolicy: 'Undefined' }
            ];
            tableColumns = ['Scope', 'ExecutionPolicy'];
          } else {
            lastRawOutput = 'RemoteSigned';
            data = ['RemoteSigned'];
            isRawText = true;
          }
        } else if (cmd === 'test-netconnection') {
          const host = getParam(tokens, ['-ComputerName']) || pos[0] || 'example.com';
          const port = getParam(tokens, ['-Port']) || '443';
          data = [{
            ComputerName: host,
            RemoteAddress: host === 'example.com' ? '93.184.216.34' : '127.0.0.1',
            RemotePort: port,
            TcpTestSucceeded: true
          }];
          listFormat = true;
        } else if (cmd === 'get-netipaddress') {
          const af = (getParam(tokens, ['-AddressFamily']) || '').toLowerCase();
          const rows = [
            { InterfaceAlias: 'Wi-Fi', IPAddress: '192.168.1.42', AddressFamily: 'IPv4', PrefixLength: 24 },
            { InterfaceAlias: 'Loopback Pseudo-Interface 1', IPAddress: '127.0.0.1', AddressFamily: 'IPv4', PrefixLength: 8 },
            { InterfaceAlias: 'Wi-Fi', IPAddress: 'fe80::1a2b:3c4d', AddressFamily: 'IPv6', PrefixLength: 64 }
          ];
          data = af ? rows.filter((r) => r.AddressFamily.toLowerCase() === af) : rows;
          tableColumns = ['InterfaceAlias', 'IPAddress', 'AddressFamily', 'PrefixLength'];
        } else if (cmd === 'measure-command') {
          const ms = (11 + Math.random() * 16).toFixed(4);
          data = [{
            Days: 0,
            Hours: 0,
            Minutes: 0,
            Seconds: 0,
            Milliseconds: Math.floor(Number(ms)),
            TotalMilliseconds: ms
          }];
          listFormat = true;
        } else if (cmd === 'where-object') {
          if (!Array.isArray(data)) return { type: 'error', text: 'Where-Object expects piped objects.' };
          const braceMatch = stage.match(/\{([\s\S]+)\}/);
          if (braceMatch) {
            const expr = braceMatch[1].trim();
            // Split on top-level -or first, then -and within each group
            const orGroups = expr.split(/\s+-or\s+/i);
            data = data.filter((item) =>
              orGroups.some((group) => {
                const andClauses = group.split(/\s+-and\s+/i);
                return andClauses.every((cl) => {
                  const m = cl.trim().match(/^\$_\.([a-zA-Z0-9_]+)\s+-(eq|ne|gt|ge|lt|le|like|notlike|match)\s+(.+)$/i);
                  if (!m) return false;
                  return evaluateComparison(getValueCI(item, m[1]), '-' + m[2], m[3]);
                });
              })
            );
          } else {
            const rest = tokens.slice(1);
            const prop = rest[0]?.replace(/^\$_\./, '');
            const op = (rest[1] || '-eq').toLowerCase();
            const val = rest[2];
            data = data.filter((item) => {
              const left = getValueCI(item, prop);
              if (left === undefined) return false;
              return evaluateComparison(left, op, val);
            });
          }
          isRawText = false;
          lastRawOutput = null;
        } else if (cmd === 'sort-object') {
          if (!Array.isArray(data)) return { type: 'error', text: 'Sort-Object expects piped objects.' };
          const prop = pos[0] || getParam(tokens, ['-Property']);
          const desc = hasSwitch(tokens, '-Descending');
          data = [...data].sort((a, b) => {
            const va = prop ? getValueCI(a, prop) : a;
            const vb = prop ? getValueCI(b, prop) : b;
            let cmp;
            if (typeof va === 'number' && typeof vb === 'number') cmp = va - vb;
            else cmp = String(va ?? '').localeCompare(String(vb ?? ''));
            return desc ? -cmp : cmp;
          });
          isRawText = false;
          lastRawOutput = null;
        } else if (cmd === 'select-object') {
          if (!Array.isArray(data)) return { type: 'error', text: 'Select-Object expects piped objects.' };
          const first = Number(getParam(tokens, ['-First']));
          const last = Number(getParam(tokens, ['-Last']));
          const expand = getParam(tokens, ['-ExpandProperty']);
          if (expand) {
            lastRawOutput = data.map((item) => getValueCI(item, expand) ?? '').join('\n');
            data = data.map((item) => getValueCI(item, expand) ?? '');
            isRawText = true;
          } else {
            if (pos.length > 0) {
              const chosen = pos.flatMap((p) => p.split(',')).map((p) => p.trim()).filter(Boolean);
              data = data.map((item) => {
                const obj = {};
                chosen.forEach((c) => {
                  const keyMatch = Object.keys(item).find((k) => k.toLowerCase() === c.toLowerCase());
                  obj[keyMatch || c] = keyMatch ? item[keyMatch] : '';
                });
                return obj;
              });
              tableColumns = Object.keys(data[0] || {});
            }
            if (first > 0) data = data.slice(0, first);
            if (last > 0) data = data.slice(-last);
            isRawText = false;
            lastRawOutput = null;
          }
        } else if (cmd === 'group-object') {
          if (!Array.isArray(data)) return { type: 'error', text: 'Group-Object expects piped objects.' };
          const prop = pos[0] || getParam(tokens, ['-Property']);
          const counts = new Map();
          data.forEach((item) => {
            const key = String(prop ? getValueCI(item, prop) : item);
            counts.set(key, (counts.get(key) || 0) + 1);
          });
          data = Array.from(counts.entries()).map(([Name, Count]) => ({ Count, Name }));
          tableColumns = ['Count', 'Name'];
          isRawText = false;
          lastRawOutput = null;
        } else if (cmd === 'measure-object') {
          const prop = pos[0] || getParam(tokens, ['-Property']);
          const count = Array.isArray(data) ? data.length : 0;
          const out = { Count: count };
          if (prop && Array.isArray(data)) {
            const nums = data.map((d) => Number(getValueCI(d, prop))).filter((n) => !isNaN(n));
            if (hasSwitch(tokens, '-Sum')) out.Sum = nums.reduce((a, b) => a + b, 0);
            if (hasSwitch(tokens, '-Average')) out.Average = nums.length ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2) : 0;
            out.Property = prop;
          }
          if (hasSwitch(tokens, '-Line') && Array.isArray(data)) {
            out.Lines = count;
          }
          data = [out];
          listFormat = true;
          isRawText = false;
          lastRawOutput = null;
        } else if (cmd === 'format-table') {
          if (pos.length > 0) {
            tableColumns = pos.flatMap((p) => p.split(',')).map((p) => p.trim()).filter(Boolean);
          }
          listFormat = false;
          isRawText = false;
          lastRawOutput = null;
        } else if (cmd === 'format-list') {
          listFormat = true;
          isRawText = false;
          lastRawOutput = null;
        } else if (cmd === 'get-member') {
          if (!Array.isArray(data) || !data.length) return { type: 'error', text: 'Get-Member: Pipe an object first (e.g., Get-Date | Get-Member).' };
          const sample = data[0];
          const typeName = sample.__typeName || 'System.Management.Automation.PSCustomObject';
          const members = Object.keys(sample)
            .filter((k) => !k.startsWith('__'))
            .map((k) => ({ Name: k, MemberType: 'Property', Definition: `${typeof sample[k]} ${k} {get;}` }));
          return { type: 'ok', text: `   TypeName: ${typeName}\n\n${formatObjectsAsTable(members)}`, data: members };
        } else if (cmd === 'foreach-object') {
          if (!Array.isArray(data)) return { type: 'error', text: 'ForEach-Object expects piped objects.' };
          const braceMatch = stage.match(/\{([\s\S]+)\}/);
          const body = braceMatch ? braceMatch[1].trim() : '';
          lastRawOutput = data.map((item) => {
            if (/^\$_\.([a-zA-Z0-9_]+)$/.test(body)) {
              const prop = body.slice(3);
              return String(getValueCI(item, prop) ?? '');
            }
            if (item && typeof item === 'object' && item.Name !== undefined) {
              return `Item: ${item.Name} (${item.Length || 0} bytes)`;
            }
            return JSON.stringify(item);
          }).join('\n');
          isRawText = true;
        } else {
          const tip = getCoachTip(input);
          return {
            type: 'error',
            text: `${rawCmd}: Command not simulated in this offline sandbox.\n${tip || 'Tip: Type "help" to list all supported sandbox cmdlets and pipelines.'}`
          };
        }
      }

      if (isRawText && lastRawOutput !== null) {
        return { type: 'ok', text: lastRawOutput, data };
      }
      if (listFormat) {
        return { type: 'ok', text: formatObjectsAsList(data), data };
      }
      return { type: 'ok', text: formatObjectsAsTable(data, tableColumns), data };
    }

    function execute(rawInput) {
      const input = rawInput.trim();
      if (!input) return { type: 'empty', text: '' };
      historyLog.push(input);

      // Show friendly coaching tip right away for common Linux/CMD/operator mistakes
      const coachTip = getCoachTip(input);
      if (coachTip && (/^(ls\s+-[la]+|rm\s+-rf?|grep\b|curl\b|ipconfig\b|ifconfig\b|ps\s+aux\b|tail\s+-f\b)/i.test(input) || /where(-object|\?)/i.test(input))) {
        return { type: 'info', text: coachTip };
      }

      try {
        // Variable assignment: $varName = <expression>
        const assignMatch = input.match(/^\$([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*([\s\S]+)$/);
        if (assignMatch) {
          const varName = assignMatch[1];
          const expr = assignMatch[2].trim();
          const res = executePipeline(expr);
          if (res.type === 'error') return res;
          variables[varName] = res.data !== undefined && res.data !== null ? res.data : [res.text];
          const count = Array.isArray(variables[varName]) ? variables[varName].length : 1;
          return { type: 'ok', text: `(Saved ${count} item(s) to $${varName})` };
        }

        const result = executePipeline(input);
        if (coachTip && result.type === 'ok') {
          return { type: 'ok', text: `${result.text}\n\n${coachTip}` };
        }
        return result;
      } catch (err) {
        return { type: 'error', text: `Error: ${err.message}` };
      }
    }

    function autocomplete(partial) {
      const trimmed = partial.trim();
      if (!trimmed) return [];
      const parts = trimmed.split(/\s+/);
      if (parts.length === 1) {
        const prefix = parts[0].toLowerCase();
        if (prefix.startsWith('$')) {
          return Object.keys(variables)
            .map((v) => '$' + v)
            .filter((v) => v.toLowerCase().startsWith(prefix));
        }
        const allNames = (getCommands ? getCommands().map((c) => c.name) : []).concat(Object.keys(ALIAS_MAP));
        return Array.from(new Set(allNames.filter((n) => n.toLowerCase().startsWith(prefix)))).slice(0, 5);
      }
      const last = parts[parts.length - 1].toLowerCase();
      const cur = resolveNode('.').node;
      if (cur && cur.children) {
        return Object.keys(cur.children)
          .filter((name) => name.toLowerCase().startsWith(last))
          .map((match) => [...parts.slice(0, -1), match].join(' '));
      }
      return [];
    }

    return { reset, getPrompt, execute, autocomplete, getCoachTip };
  }

  const exported = { createLabEngine, getCoachTip, evaluateComparison };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  if (global) {
    global.PSLab = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
