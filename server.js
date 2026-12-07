const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const consultationHandler = require('./api/consultation.js');
const newsletterHandler = require('./api/newsletter.js');

let port = parseInt(process.env.PORT || '3000', 10);

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.webmanifest': 'application/manifest+json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=UTF-8',
  '.xml': 'application/xml; charset=UTF-8'
};

const server = http.createServer((req, res) => {
  const reqUrl = req.url || '/';
  const reqPath = decodeURI(reqUrl.split('?')[0]);

  // Route: /api/consultation
  if (reqPath === '/api/consultation') {
    return consultationHandler(req, res);
  }

  // Route: /api/newsletter
  if (reqPath === '/api/newsletter') {
    return newsletterHandler(req, res);
  }

  // Static files resolution
  let safePath = reqPath;
  if (safePath === '/' || safePath === '') safePath = '/index.html';
  safePath = path.normalize(safePath).replace(/^(\.\.[\/\\])+/, '');

  let filePath = path.join(__dirname, safePath);
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    // Check in public/
    const publicCandidate = path.join(__dirname, 'public', safePath);
    if (fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()) {
      filePath = publicCandidate;
    }
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Serve custom 404.html
      const error404Path = path.join(__dirname, '404.html');
      if (fs.existsSync(error404Path)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' });
        fs.createReadStream(error404Path).pipe(res);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
        res.end('404 Not Found');
      }
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable'
    };

    const acceptEncoding = req.headers['accept-encoding'] || '';
    const compressible = ['.html', '.css', '.js', '.svg', '.json', '.xml', '.txt', '.webmanifest'].includes(ext);
    if (compressible && acceptEncoding.includes('gzip')) {
      headers['Content-Encoding'] = 'gzip';
      headers['Vary'] = 'Accept-Encoding';
      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(zlib.createGzip()).pipe(res);
    } else {
      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(res);
    }
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' || err.code === 'EACCES') {
    port++;
    server.listen(port);
  } else {
    console.error(err);
  }
});

server.on('listening', () => {
  const actualPort = server.address().port;
  console.log(`\n🌿 MaaZeen local server running at:\n   > Local:   http://localhost:${actualPort}/\n`);
});

server.listen(port);
