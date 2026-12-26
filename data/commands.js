'use strict';

const beginner = require('./commands-beginner');
const intermediate = require('./commands-intermediate');
const advanced = require('./commands-advanced');
const commandsExtra = require('./commands-extra');
const extraBegInt = require('./extra-examples-beg-int');
const extraAdv = require('./extra-examples-adv');

const EXTRA_EXAMPLES = { ...extraBegInt, ...extraAdv };

const PLATFORM_NOTES = {
  'get-service': 'Windows only. On Linux use `systemctl list-units --type=service`; on macOS use `launchctl list`.',
  'restart-service': 'Windows only. On Linux use `sudo systemctl restart <service>`; on macOS use `sudo launchctl kickstart -k system/<label>`.',
  'get-winevent': 'Windows only. On Linux use `journalctl -p err -n 10`; on macOS use `log show --last 1h --predicate \'eventMessage contains "error"\'`.',
  'test-netconnection': 'Windows only. On Linux/macOS use `nc -zv example.com 443`, `curl -I`, or `traceroute`.',
  'get-netipaddress': 'Windows only. On Linux use `ip addr show`; on macOS use `ifconfig`.',
  'set-executionpolicy': 'Windows only. Execution policy is ignored on Linux and macOS (PowerShell runs scripts based on file permissions).',
  'get-acl': 'Windows only. On Linux/macOS use `ls -la` or `stat` for POSIX file permissions.',
  'register-scheduledtask': 'Windows only. On Linux use `crontab -e` or systemd timers; on macOS use `launchd`.'
};

function enrichCommand(cmd) {
  const isWindowsOnly = /\(Windows\)/i.test(cmd.version) || Boolean(PLATFORM_NOTES[cmd.id]);
  const extras = EXTRA_EXAMPLES[cmd.id] || [];
  return {
    ...cmd,
    examples: [...cmd.examples, ...extras],
    platform: isWindowsOnly ? 'windows' : 'cross-platform',
    platformNote: PLATFORM_NOTES[cmd.id] || ''
  };
}

const commands = [...beginner, ...intermediate, ...advanced, ...commandsExtra].map(enrichCommand);

const byId = new Map(commands.map((cmd) => [cmd.id.toLowerCase(), cmd]));

function getCommandById(id) {
  if (!id) return null;
  const key = id.toLowerCase();
  if (byId.has(key)) return byId.get(key);
  return (
    commands.find(
      (cmd) =>
        cmd.name.toLowerCase() === key ||
        cmd.aliases.some((alias) => alias.toLowerCase() === key)
    ) || null
  );
}

function filterCommands({ level = '', category = '', q = '', safety = '', platform = '' } = {}) {
  const normLevel = level.trim().toLowerCase();
  const normCategory = category.trim().toLowerCase();
  const normSafety = safety.trim().toLowerCase();
  const normPlatform = platform.trim().toLowerCase();
  const query = q.trim().toLowerCase();

  return commands.filter((cmd) => {
    if (normLevel && normLevel !== 'all' && cmd.level !== normLevel) return false;
    if (normCategory && normCategory !== 'all' && cmd.category.toLowerCase() !== normCategory) return false;
    if (normSafety && normSafety !== 'all' && cmd.safety !== normSafety) return false;
    if (normPlatform && normPlatform !== 'all' && cmd.platform !== normPlatform) return false;
    if (!query) return true;

    const haystack = [
      cmd.name,
      cmd.verb,
      cmd.noun,
      cmd.category,
      cmd.platform,
      cmd.synopsis,
      cmd.description,
      ...cmd.aliases,
      ...cmd.parameters.map((p) => `${p.name} ${p.description}`),
      ...cmd.examples.map((e) => `${e.title} ${e.command}`)
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
}

function getSummary() {
  const counts = { all: commands.length, beginner: 0, intermediate: 0, advanced: 0 };
  const platforms = { 'cross-platform': 0, windows: 0 };
  const categories = new Set();

  for (const cmd of commands) {
    counts[cmd.level] = (counts[cmd.level] || 0) + 1;
    platforms[cmd.platform] = (platforms[cmd.platform] || 0) + 1;
    categories.add(cmd.category);
  }

  return {
    counts,
    platforms,
    categories: Array.from(categories)
  };
}

module.exports = {
  commands,
  getCommandById,
  filterCommands,
  getSummary
};
