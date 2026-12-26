'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { commands, getSummary, filterCommands } = require('../data/commands');
const concepts = require('../data/concepts');
const { createAppServer, ASSET_VERSION } = require('../server');
const { createLabEngine, getCoachTip, evaluateComparison } = require('../public/js/terminal');

function httpGet(server, path) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    http.get({ hostname: '127.0.0.1', port: addr.port, path }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    }).on('error', reject);
  });
}

test('Command dataset completeness & referential integrity', () => {
  const summary = getSummary();
  assert.equal(summary.counts.all, 72);
  assert.equal(summary.counts.beginner, 24);
  assert.equal(summary.counts.intermediate, 24);
  assert.equal(summary.counts.advanced, 24);
  assert.ok(summary.platforms['cross-platform'] > 0);
  assert.ok(summary.platforms.windows > 0);

  const ids = new Set(commands.map((c) => c.id));
  assert.equal(ids.size, 72);

  for (const cmd of commands) {
    assert.ok(cmd.name && cmd.synopsis && cmd.syntax.length > 0 && cmd.examples.length > 0);
    assert.ok(cmd.platform === 'windows' || cmd.platform === 'cross-platform');
    for (const rel of cmd.related) {
      assert.ok(ids.has(rel), `Broken related link ${cmd.id} -> ${rel}`);
    }
  }

  for (const tr of concepts.translator) {
    assert.ok(ids.has(tr.cmdId), `Broken translator cmdId ${tr.from} -> ${tr.cmdId}`);
  }
  for (const rec of concepts.recipes) {
    for (const cid of rec.cmdIds) {
      assert.ok(ids.has(cid), `Broken recipe cmdId ${rec.id} -> ${cid}`);
    }
  }
  assert.equal(concepts.missions.length, 3);
  assert.equal(concepts.challenges.length, 9);
});

test('Platform filtering works cleanly', () => {
  const winOnly = filterCommands({ platform: 'windows' });
  const xplat = filterCommands({ platform: 'cross-platform' });
  assert.ok(winOnly.length > 0);
  assert.ok(xplat.length > 0);
  assert.equal(winOnly.length + xplat.length, 72);
});

test('Node.js server endpoints & automated asset versioning', async (t) => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());

  const health = await httpGet(server, '/api/health');
  assert.equal(health.status, 200);
  const hJson = JSON.parse(health.body);
  assert.equal(hJson.assetVersion, ASSET_VERSION);
  assert.equal(hJson.commands, 72);

  const filtered = await httpGet(server, '/api/commands?platform=windows');
  assert.equal(filtered.status, 200);
  const fJson = JSON.parse(filtered.body);
  assert.ok(fJson.total > 0 && fJson.commands.every((c) => c.platform === 'windows'));

  const single = await httpGet(server, '/api/commands/get-childitem');
  assert.equal(single.status, 200);
  assert.equal(JSON.parse(single.body).name, 'Get-ChildItem');

  const missing = await httpGet(server, '/api/commands/does-not-exist');
  assert.equal(missing.status, 404);

  const html = await httpGet(server, '/');
  assert.equal(html.status, 200);
  assert.ok(!html.body.includes('__ASSET_VERSION__'), 'index.html should have injected asset version');
  assert.ok(html.body.includes(`/css/styles.css?v=${ASSET_VERSION}`));
  assert.ok(html.body.includes(`/js/app.js?v=${ASSET_VERSION}`));
  assert.equal(html.headers['cache-control'], 'no-cache');

  const sw = await httpGet(server, '/sw.js');
  assert.equal(sw.status, 200);
  assert.ok(!sw.body.includes('__ASSET_VERSION__'), 'sw.js should have injected asset version');
  assert.ok(sw.body.includes(`psforall-${ASSET_VERSION}`));
  assert.equal(sw.headers['service-worker-allowed'], '/');
});

test('Simulated PowerShell lab: variables, operators, file ops, history & coach', () => {
  const lab = createLabEngine(() => commands);

  // Variables & script-block Where-Object
  const assign = lab.execute('$procs = Get-Process');
  assert.equal(assign.type, 'ok');
  assert.match(assign.text, /\$procs/);

  const filtered = lab.execute('$procs | Where-Object { $_.CPU -gt 50 }');
  assert.equal(filtered.type, 'ok');
  assert.match(filtered.text, /code/);
  assert.match(filtered.text, /chrome/);
  assert.ok(!filtered.text.includes('conhost'));

  // File ops: New-Item, Copy-Item, Rename-Item, Move-Item, Export-Csv
  assert.equal(lab.execute('New-Item -Path Demo -ItemType Directory').type, 'ok');
  assert.equal(lab.execute('Copy-Item notes.txt -Destination copy.txt').type, 'ok');
  assert.equal(lab.execute('Rename-Item copy.txt -NewName renamed.txt').type, 'ok');
  assert.equal(lab.execute('Move-Item renamed.txt -Destination Demo').type, 'ok');
  assert.equal(lab.execute('Test-Path Demo\\renamed.txt').text, 'True');
  assert.equal(lab.execute('$procs | Export-Csv procs.csv').type, 'ok');
  assert.equal(lab.execute('Test-Path procs.csv').text, 'True');

  // History
  const hist = lab.execute('Get-History');
  assert.match(hist.text, /Get-Process/);

  // Comparison helpers
  assert.equal(evaluateComparison('hello.ps1', '-like', '*.ps1'), true);
  assert.equal(evaluateComparison('hello.txt', '-notlike', '*.ps1'), true);
  assert.equal(evaluateComparison('ERR-404', '-match', 'ERR-\\d+'), true);
  assert.equal(evaluateComparison(42, '-ge', '42'), true);

  // Error Coach
  const lsTip = lab.execute('ls -la');
  assert.equal(lsTip.type, 'info');
  assert.ok(!lsTip.text.includes('`'), 'Terminal Error Coach tips should not contain literal backticks');
  assert.match(lsTip.text, /Get-ChildItem -Force/);
  assert.match(getCoachTip('Get-Service | Where-Object Status = Running'), /-eq/);

  // Regression tests for discovered bugs
  const aliasDef = lab.execute('Get-Alias -Definition Get-ChildItem');
  assert.equal(aliasDef.type, 'ok');
  assert.match(aliasDef.text, /ls -> Get-ChildItem/);

  const orFilter = lab.execute('Get-Process | Where-Object { $_.CPU -gt 100 -or $_.ProcessName -eq "node" }');
  assert.equal(orFilter.type, 'ok');
  assert.match(orFilter.text, /code/);
  assert.match(orFilter.text, /node/);
  assert.ok(!orFilter.text.includes('conhost'));

  const wildcardRecurse = lab.execute('Get-ChildItem *.ps1 -Recurse');
  assert.equal(wildcardRecurse.type, 'ok');
  assert.match(wildcardRecurse.text, /backup\.ps1/);

  const badCopy = lab.execute('Copy-Item notes.txt -Destination MissingDir\\a.txt');
  assert.equal(badCopy.type, 'error');
  assert.equal(lab.execute('Test-Path MissingDir').text, 'False');

  const eqCoach = lab.execute('Get-Service | Where-Object Status = Running');
  assert.equal(eqCoach.type, 'info');
  assert.match(eqCoach.text, /-eq/);

  // Every tryable example across all commands & recipes must execute without error
  for (const cmd of commands) {
    for (const ex of cmd.examples) {
      if (ex.tryable) {
        lab.reset();
        const r = lab.execute(ex.command);
        assert.notEqual(r.type, 'error', `Tryable example failed for ${cmd.id}: ${ex.command} -> ${r.text}`);
      }
    }
  }
  for (const rec of concepts.recipes) {
    if (rec.tryable) {
      lab.reset();
      const r = lab.execute(rec.command);
      assert.notEqual(r.type, 'error', `Tryable recipe failed for ${rec.id}: ${rec.command} -> ${r.text}`);
    }
  }
});
