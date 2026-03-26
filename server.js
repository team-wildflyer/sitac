#!/usr/bin/env node
/**
 * SITAC dev server — serves review app, symbols, and maplib demo.
 * Provides API to update catalog.json from the review app.
 *
 * Usage: node server.js [port]
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = parseInt(process.argv[2] || '3000', 10);
const ROOT = __dirname;
const CATALOG_PATH = path.join(ROOT, 'catalog.json');

const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ts': 'text/plain',
};

function serveCatalog(res) {
  const data = fs.readFileSync(CATALOG_PATH, 'utf8');
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(data);
}

function handleCatalogUpdate(req, res) {
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    try {
      const updates = JSON.parse(body);
      // updates is { symbolId: { status, reviewNotes } }
      const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));

      let changed = 0;
      for (const cat of catalog.categories) {
        for (const sym of cat.symbols) {
          if (updates[sym.id]) {
            const u = updates[sym.id];
            if (u.status !== undefined) sym.status = u.status;
            if (u.reviewNotes !== undefined) sym.reviewNotes = u.reviewNotes;
            changed++;
          }
        }
      }

      fs.writeFileSync(CATALOG_PATH, JSON.stringify(catalog, null, 2) + '\n');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, changed }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
  });
}

function serveStatic(reqPath, res) {
  // Map URL paths to filesystem
  let filePath;
  if (reqPath === '/' || reqPath === '/index.html') {
    filePath = path.join(ROOT, 'review-app.html');
  } else {
    filePath = path.join(ROOT, reqPath);
  }

  // Prevent directory traversal
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found: ' + reqPath);
    return;
  }

  // If it's a directory, look for index.html inside it
  if (fs.statSync(filePath).isDirectory()) {
    const indexPath = path.join(filePath, 'index.html');
    if (fs.existsSync(indexPath)) {
      filePath = indexPath;
    } else {
      res.writeHead(404);
      res.end('Not found: ' + reqPath);
      return;
    }
  }

  const ext = path.extname(filePath);
  const mime = MIME[ext] || 'application/octet-stream';
  const data = fs.readFileSync(filePath);
  res.writeHead(200, { 'Content-Type': mime });
  res.end(data);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  // CORS for API
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  // API routes
  if (url.pathname === '/api/catalog') {
    if (req.method === 'GET') return serveCatalog(res);
    if (req.method === 'POST') return handleCatalogUpdate(req, res);
  }

  // Static files
  serveStatic(url.pathname, res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`SITAC dev server running at http://localhost:${PORT}`);
  console.log(`  Review app:  http://localhost:${PORT}/`);
  console.log(`  Demo map:    http://localhost:${PORT}/maplib/demo/`);
  console.log(`  Catalog API: http://localhost:${PORT}/api/catalog`);
  console.log();
});
