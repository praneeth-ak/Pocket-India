/**
 * ⚠️ DEPRECATED - This Node.js server is no longer used ⚠️
 * 
 * This file is kept for reference only. The application now uses
 * Django backend as the primary server for both API endpoints and
 * static file serving.
 * 
 * To run the application, use the Django server instead:
 *   cd .vscode/Python-Django-Blog-Website-main
 *   python manage.py runserver
 * 
 * All authentication and API functionality has been migrated to Django.
 * See README.md for complete setup instructions.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ROOT = path.resolve(__dirname);
const DATA_DIR = path.join(ROOT, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SESSION_TTL = 1000 * 60 * 60 * 12; // 12 hours

const sessions = new Map();

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile(filePath, fallback) {
  try {
    const txt = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(txt);
  } catch (e) {
    return fallback;
  }
}

function writeJsonFile(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function loadUsers() {
  return readJsonFile(USERS_FILE, []);
}

function saveUsers(users) {
  ensureDataDir();
  writeJsonFile(USERS_FILE, users);
}

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function safeUser(user) {
  if (!user) return null;
  const { passwordHash, salt, ...rest } = user;
  return rest;
}

function hashPassword(password, salt) {
  return crypto.createHash('sha256').update(String(salt) + String(password)).digest('hex');
}

function newUserId() {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : crypto.randomBytes(16).toString('hex');
}

function createSession(userId) {
  const token = crypto.randomBytes(24).toString('hex');
  const expires = Date.now() + SESSION_TTL;
  sessions.set(token, { userId, expires });
  return { token, expires };
}

function revokeSession(token) {
  if (token) sessions.delete(token);
}

function getTokenFromReq(req) {
  const header = req.headers['authorization'] || req.headers['Authorization'];
  if (!header) return null;
  const parts = header.split(' ');
  if (parts.length < 2) return null;
  if (parts[0].toLowerCase() !== 'bearer') return null;
  return parts[1].trim();
}

function authenticateRequest(req) {
  const token = getTokenFromReq(req);
  if (!token) return null;
  const entry = sessions.get(token);
  if (!entry) return null;
  if (entry.expires && entry.expires < Date.now()) {
    sessions.delete(token);
    return null;
  }
  const users = loadUsers();
  const user = users.find(u => u.id === entry.userId);
  if (!user) {
    sessions.delete(token);
    return null;
  }
  return { user, token };
}

ensureDataDir();

function contentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp'
  };
  return map[ext] || 'application/octet-stream';
}

function sendFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) return send404(res);
    res.writeHead(200, { 'Content-Type': contentType(filePath), 'Access-Control-Allow-Origin': '*' });
    res.end(data);
  });
}

function sendJSON(res, obj, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(obj, null, 2));
}

function send404(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}

function listStates() {
  const dir = path.join(ROOT, 'states');
  try {
    return fs.readdirSync(dir).filter(f => f.endsWith('.html'));
  } catch (e) {
    return [];
  }
}

function extractTitle(html) {
  const m = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
  return m ? m[1].trim() : null;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = decodeURIComponent(parsed.pathname);

  // API routes
  if (pathname === '/api/states' && req.method === 'GET') {
    const files = listStates();
    const out = files.map(f => {
      const slug = path.basename(f, '.html');
      const html = fs.readFileSync(path.join(ROOT, 'states', f), 'utf8');
      return { slug, title: extractTitle(html) || slug };
    });
    return sendJSON(res, out);
  }

  if (pathname.startsWith('/api/state/') && req.method === 'GET') {
    const slug = pathname.replace('/api/state/', '');
    const file = path.join(ROOT, 'states', slug + '.html');
    if (!fs.existsSync(file)) return send404(res);
    const html = fs.readFileSync(file, 'utf8');
    // return the main content (between <main>..</main>) if present, otherwise full HTML
    const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const main = m ? m[1].trim() : html;
    return sendJSON(res, { slug, html: main });
  }

  // GET /api/state-json/:slug -> parsed sections as structured JSON
  if (pathname.startsWith('/api/state-json/') && req.method === 'GET') {
    const slug = pathname.replace('/api/state-json/', '');
    const file = path.join(ROOT, 'states', slug + '.html');
    if (!fs.existsSync(file)) return send404(res);
    const html = fs.readFileSync(file, 'utf8');
    const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const mainHtml = m ? m[1].trim() : html;

    // Helper: extract sections by <h2> headings inside main
    const sections = [];
    // match <section>...</section> blocks and capture inner content
    const sectionRegex = /<section[^>]*>([\s\S]*?)<\/section>/gi;
    let match;
    while ((match = sectionRegex.exec(mainHtml)) !== null) {
      const block = match[1];
      // find a heading within the block (h2 or h3)
      const hMatch = block.match(/<h2[^>]*>([^<]+)<\/h2>/i) || block.match(/<h3[^>]*>([^<]+)<\/h3>/i);
      const title = hMatch ? hMatch[1].trim() : null;
      const inner = block.trim();
      // extract images (prefer srcset first entry, then src)
      const imgs = [];
      const imgRegex = /<img[^>]*?(?:srcset=["']([^"']+)["'][^>]*|src=["']([^"']+)["'])[\s\S]*?>/gi;
      let im;
      while ((im = imgRegex.exec(inner)) !== null) {
        const srcset = im[1];
        const src = im[2];
        if (srcset) {
          const first = srcset.split(',')[0].trim().split(' ')[0];
          imgs.push(first);
        } else if (src) imgs.push(src);
      }
      // extract figures with figcaption
      const figs = [];
      const figRegex = /<figure[^>]*>([\s\S]*?)<\/figure>/gi;
      let fg;
      while ((fg = figRegex.exec(inner)) !== null) {
        const figHtml = fg[1];
        const imgm = figHtml.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i);
        const capm = figHtml.match(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i);
        figs.push({ img: imgm ? imgm[1] : null, caption: capm ? capm[1].replace(/<[^>]+>/g, '').trim() : null });
      }
      // extract list items
      const lis = [];
      const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
      let li;
      while ((li = liRegex.exec(inner)) !== null) {
        const txt = li[1].replace(/<[^>]+>/g, '').trim();
        if (txt) lis.push(txt);
      }
      // extract plain text (strip tags and excessive whitespace)
      const text = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      sections.push({ title, html: inner, text, images: imgs, figures: figs, list: lis });
    }

    // Also attempt to extract the page H1 title
    const titleMatch = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
    const pageTitle = titleMatch ? titleMatch[1].trim() : slug;

    return sendJSON(res, { slug, title: pageTitle, sections });
  }

  if (pathname.startsWith('/api/images/') && req.method === 'GET') {
    const slug = pathname.replace('/api/images/', '');
    const dir = path.join(ROOT, 'assets', 'images', slug);
    if (!fs.existsSync(dir)) return send404(res);
    const items = fs.readdirSync(dir).filter(Boolean);
    return sendJSON(res, { slug, images: items });
  }

  if (pathname.startsWith('/api/attractions/') && req.method === 'GET') {
    const slug = pathname.replace('/api/attractions/', '');
    const dataFile = path.join(ROOT, 'data', 'attractions.json');
    let mapping = {};
    try { mapping = JSON.parse(fs.readFileSync(dataFile, 'utf8')); } catch (e) {}
    const items = mapping[slug] || [];
    // Build OSM/OSRM links that center on the attraction and include a loc param
    const enriched = items.map(it => {
      if (it.lat && it.lon) {
        const center = `${it.lat},${it.lon}`;
        // map.project-osrm.org with center & loc - works as a directions/map preview
        const osrm = `https://map.project-osrm.org/?z=13&center=${center}&loc=${it.lat},${it.lon}`;
        return { ...it, osrm_url: osrm };
      }
      return it;
    });
    return sendJSON(res, { slug, attractions: enriched });
  }

  // GET /api/contacts -> return stored contacts
  if (pathname === '/api/contacts' && req.method === 'GET') {
    const contactsFile = path.join(ROOT, 'data', 'contacts.json');
    let arr = [];
    try { arr = JSON.parse(fs.readFileSync(contactsFile, 'utf8')); } catch (e) {}
    return sendJSON(res, { contacts: arr });
  }

  if (pathname === '/api/contact' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const json = JSON.parse(body || '{}');
      const { name, email, message } = json;
      if (!name || !message) return sendJSON(res, { error: 'name and message required' }, 400);
      const contactsFile = path.join(ROOT, 'data', 'contacts.json');
      let arr = [];
      try { arr = JSON.parse(fs.readFileSync(contactsFile, 'utf8')); } catch (e) {}
      const entry = { id: Date.now(), name, email: email || null, message, ts: new Date().toISOString() };
      arr.push(entry);
      fs.writeFileSync(contactsFile, JSON.stringify(arr, null, 2), 'utf8');
      return sendJSON(res, { ok: true, entry }, 201);
    } catch (e) {
      return sendJSON(res, { error: 'invalid json' }, 400);
    }
  }

  if (pathname === '/api/auth/register' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const payload = JSON.parse(body || '{}');
      const username = String(payload.username || '').trim();
      const email = String(payload.email || '').trim();
      const password = String(payload.password || '');

      if (!username || !email || !password) {
        return sendJSON(res, { error: 'username, email, and password are required' }, 400);
      }
      if (password.length < 6) {
        return sendJSON(res, { error: 'password must be at least 6 characters' }, 400);
      }

      const users = loadUsers();
      if (users.some(u => normalize(u.username) === normalize(username))) {
        return sendJSON(res, { error: 'username already exists' }, 409);
      }
      if (users.some(u => normalize(u.email) === normalize(email))) {
        return sendJSON(res, { error: 'email already registered' }, 409);
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = hashPassword(password, salt);
      const user = {
        id: newUserId(),
        username,
        email,
        salt,
        passwordHash,
        is_admin: users.length === 0, // first user becomes admin by default
        createdAt: new Date().toISOString()
      };
      users.push(user);
      saveUsers(users);
      return sendJSON(res, { ok: true, user: safeUser(user) }, 201);
    } catch (e) {
      return sendJSON(res, { error: 'invalid json' }, 400);
    }
  }

  if (pathname === '/api/auth/login' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const payload = JSON.parse(body || '{}');
      const username = String(payload.username || '').trim();
      const password = String(payload.password || '');
      if (!username || !password) {
        return sendJSON(res, { error: 'username and password are required' }, 400);
      }
      const users = loadUsers();
      const match = users.find(u => normalize(u.username) === normalize(username) || normalize(u.email) === normalize(username));
      if (!match) {
        return sendJSON(res, { error: 'invalid credentials' }, 401);
      }
      const hashed = hashPassword(password, match.salt);
      if (hashed !== match.passwordHash) {
        return sendJSON(res, { error: 'invalid credentials' }, 401);
      }
      const session = createSession(match.id);
      return sendJSON(res, { access_token: session.token, user: safeUser(match) });
    } catch (e) {
      return sendJSON(res, { error: 'invalid json' }, 400);
    }
  }

  if (pathname === '/api/auth/profile' && req.method === 'GET') {
    const auth = authenticateRequest(req);
    if (!auth) return sendJSON(res, { error: 'unauthorized' }, 401);
    return sendJSON(res, safeUser(auth.user));
  }

  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    const auth = authenticateRequest(req);
    if (auth && auth.token) revokeSession(auth.token);
    return sendJSON(res, { ok: true });
  }

  // Serve static files from repo root
  let filePath = path.join(ROOT, pathname === '/' ? 'index.html' : pathname);
  // Prevent directory traversal
  if (!filePath.startsWith(ROOT)) return send404(res);
  // If path is a directory, try index.html
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    const idx = path.join(filePath, 'index.html');
    if (fs.existsSync(idx)) filePath = idx;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    return sendFile(res, filePath);
  }

  // fallback 404
  send404(res);
});

server.listen(PORT, () => {
  console.log(`Server listening on http://127.0.0.1:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => process.exit(0));
