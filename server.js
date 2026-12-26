'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const { commands, getSummary, getCommandById, filterCommands } = require('./data/commands');
const concepts = require('./data/concepts');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2'
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.mjs', '.json', '.webmanifest', '.svg', '.txt']);

function computeAssetVersion() {
  const hash = crypto.createHash('sha1');
  const files = [
    path.join(PUBLIC_DIR, 'css', 'styles.css'),
    path.join(PUBLIC_DIR, 'js', 'terminal.js'),
    path.join(PUBLIC_DIR, 'js', 'app.js'),
    path.join(PUBLIC_DIR, 'index.html'),
    path.join(__dirname, 'data', 'commands.js'),
    path.join(__dirname, 'data', 'commands-extra.js'),
    path.join(__dirname, 'data', 'extra-examples-beg-int.js'),
    path.join(__dirname, 'data', 'extra-examples-adv.js'),
    path.join(__dirname, 'data', 'concepts.js')
  ];
  for (const f of files) {
    try {
      hash.update(fs.readFileSync(f));
    } catch {
      // Skip missing files during partial checks
    }
  }
  return hash.digest('hex').slice(0, 10);
}

const ASSET_VERSION = computeAssetVersion();

// Pre-compute API payload buffers & ETags for snappy responses
const apiPayloads = {
  summary: JSON.stringify({ ...getSummary(), assetVersion: ASSET_VERSION }),
  allCommands: JSON.stringify({ total: commands.length, assetVersion: ASSET_VERSION, commands }),
  concepts: JSON.stringify(concepts)
};

function makeEtag(input) {
  const hash = crypto.createHash('sha1').update(input).digest('hex').slice(0, 16);
  return `"${hash}"`;
}

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

function sendBody(req, res, statusCode, bodyBuffer, contentType, extraHeaders = {}, compressible = true) {
  setSecurityHeaders(res);
  res.setHeader('Content-Type', contentType);
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }

  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (compressible && bodyBuffer.length > 1024 && /\bgzip\b/.test(acceptEncoding)) {
    const gzipped = zlib.gzipSync(bodyBuffer);
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Content-Length', gzipped.length);
    res.writeHead(statusCode);
    if (req.method === 'HEAD') return res.end();
    return res.end(gzipped);
  }

  res.setHeader('Content-Length', bodyBuffer.length);
  res.writeHead(statusCode);
  if (req.method === 'HEAD') return res.end();
  return res.end(bodyBuffer);
}

function sendJson(req, res, statusCode, payload, cacheControl = 'public, max-age=300') {
  const jsonString = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const etag = makeEtag(jsonString);
  if (req.headers['if-none-match'] === etag) {
    setSecurityHeaders(res);
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', cacheControl);
    res.writeHead(304);
    return res.end();
  }
  sendBody(
    req,
    res,
    statusCode,
    Buffer.from(jsonString, 'utf8'),
    'application/json; charset=utf-8',
    {
      ETag: etag,
      'Cache-Control': cacheControl
    },
    true
  );
}

function handleApi(req, res, url) {
  const pathname = url.pathname;

  if (pathname === '/api/health') {
    return sendJson(
      req,
      res,
      200,
      {
        status: 'ok',
        name: 'PowerShell For All',
        version: '2.0.0',
        assetVersion: ASSET_VERSION,
        commands: commands.length,
        uptimeSeconds: Math.round(process.uptime())
      },
      'no-store'
    );
  }

  if (pathname === '/api/summary') {
    return sendJson(req, res, 200, apiPayloads.summary, 'public, max-age=300');
  }

  if (pathname === '/api/concepts') {
    return sendJson(req, res, 200, apiPayloads.concepts, 'public, max-age=300');
  }

  if (pathname === '/api/commands') {
    const level = url.searchParams.get('level') || '';
    const category = url.searchParams.get('category') || '';
    const q = url.searchParams.get('q') || '';
    const safety = url.searchParams.get('safety') || '';
    const platform = url.searchParams.get('platform') || '';

    if (!level && !category && !q && !safety && !platform) {
      return sendJson(req, res, 200, apiPayloads.allCommands, 'public, max-age=300');
    }

    const filtered = filterCommands({ level, category, q, safety, platform });
    return sendJson(
      req,
      res,
      200,
      { total: filtered.length, filters: { level, category, q, safety, platform }, commands: filtered },
      'public, max-age=60'
    );
  }

  if (pathname.startsWith('/api/commands/')) {
    const rawId = decodeURIComponent(pathname.slice('/api/commands/'.length));
    const cmd = getCommandById(rawId);
    if (!cmd) {
      return sendJson(req, res, 404, { error: 'Command not found', id: rawId }, 'no-store');
    }
    return sendJson(req, res, 200, cmd, 'public, max-age=300');
  }

  return sendJson(req, res, 404, { error: 'API endpoint not found', path: pathname }, 'no-store');
}

function getCacheHeader(relPath, ext) {
  // Always revalidate app shell, styles, scripts, and SW so PWA updates never get stuck on stale HTTP cache
  if (relPath === 'sw.js' || ext === '.html' || ext === '.css' || ext === '.js' || ext === '.mjs') {
    return 'no-cache';
  }
  if (relPath === 'manifest.json' || ext === '.webmanifest') {
    return 'public, max-age=3600';
  }
  if (relPath.startsWith('icons/')) {
    return 'public, max-age=604800, immutable';
  }
  return 'public, max-age=3600';
}

function serveStaticFile(req, res, filePath, relPath) {
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      const indexFile = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(indexFile, (indexErr, indexData) => {
        if (indexErr) {
          return sendBody(req, res, 404, Buffer.from('Not Found'), 'text/plain; charset=utf-8', {}, false);
        }
        return sendBody(
          req,
          res,
          200,
          indexData,
          'text/html; charset=utf-8',
          { 'Cache-Control': 'no-cache' },
          true
        );
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType =
      relPath === 'manifest.json'
        ? 'application/manifest+json; charset=utf-8'
        : MIME_TYPES[ext] || 'application/octet-stream';

    const etag = `W/"${stats.size}-${Math.trunc(stats.mtimeMs)}-${relPath === 'index.html' || relPath === 'sw.js' ? ASSET_VERSION : 'static'}"`;
    const cacheControl = getCacheHeader(relPath, ext);
    const extraHeaders = {
      ETag: etag,
      'Cache-Control': cacheControl
    };

    if (relPath === 'sw.js') {
      extraHeaders['Service-Worker-Allowed'] = '/';
    }

    if (req.headers['if-none-match'] === etag) {
      setSecurityHeaders(res);
      for (const [k, v] of Object.entries(extraHeaders)) {
        res.setHeader(k, v);
      }
      res.writeHead(304);
      return res.end();
    }

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        return sendBody(req, res, 500, Buffer.from('Internal Server Error'), 'text/plain; charset=utf-8', {}, false);
      }
      let outBuffer = data;
      if (relPath === 'index.html' || relPath === 'sw.js') {
        const templated = data
          .toString('utf8')
          .replace(/__ASSET_VERSION__/g, ASSET_VERSION)
          .replace(/\?v=[a-zA-Z0-9_-]+/g, `?v=${ASSET_VERSION}`);
        outBuffer = Buffer.from(templated, 'utf8');
      }
      sendBody(req, res, 200, outBuffer, contentType, extraHeaders, COMPRESSIBLE_EXTS.has(ext));
    });
  });
}

function createAppServer() {
  return http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return sendJson(req, res, 405, { error: 'Method not allowed' }, 'no-store');
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    } catch {
      return sendJson(req, res, 400, { error: 'Invalid URL' }, 'no-store');
    }

    if (parsedUrl.pathname.startsWith('/api/')) {
      return handleApi(req, res, parsedUrl);
    }

    let safePath;
    try {
      safePath = decodeURIComponent(parsedUrl.pathname);
    } catch {
      return sendBody(req, res, 400, Buffer.from('Bad Request'), 'text/plain; charset=utf-8', {}, false);
    }

    const normalized = path.posix.normalize(safePath).replace(/^\/+/, '');
    const relPath = normalized === '' ? 'index.html' : normalized;
    const resolved = path.resolve(PUBLIC_DIR, relPath);

    if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
      return sendBody(req, res, 403, Buffer.from('Forbidden'), 'text/plain; charset=utf-8', {}, false);
    }

    // If requesting a static asset that doesn't exist, return 404 rather than index.html
    if (path.extname(relPath) && !relPath.endsWith('.html')) {
      fs.access(resolved, fs.constants.R_OK, (accessErr) => {
        if (accessErr) {
          return sendBody(req, res, 404, Buffer.from('Not Found'), 'text/plain; charset=utf-8', {}, false);
        }
        serveStaticFile(req, res, resolved, relPath);
      });
      return;
    }

    serveStaticFile(req, res, resolved, relPath);
  });
}

if (require.main === module) {
  const server = createAppServer();
  server.listen(PORT, HOST, () => {
    const displayHost = HOST === '0.0.0.0' ? 'localhost' : HOST;
    console.log(`\n  PowerShell For All server running`);
    console.log(`  Local:   http://${displayHost}:${PORT}`);
    console.log(`  Loaded:  ${commands.length} commands (asset v${ASSET_VERSION})\n`);
  });

  process.on('SIGINT', () => server.close(() => process.exit(0)));
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

module.exports = { createAppServer, ASSET_VERSION };
