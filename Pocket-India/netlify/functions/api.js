const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();

function json(body, status = 200) {
  return {
    statusCode: status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
    body: JSON.stringify(body, null, 2),
  };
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

exports.handler = async function (event) {
  // Support CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: '',
    };
  }

  // The rewrite sets ?path=slug/whatever
  const query = event.queryStringParameters || {};
  const apiPath = query.path || '';

  try {
    // GET /api/states -> path === 'states'
    if (apiPath === 'states' && event.httpMethod === 'GET') {
      const files = listStates();
      const out = files.map(f => {
        const slug = path.basename(f, '.html');
        const html = fs.readFileSync(path.join(ROOT, 'states', f), 'utf8');
        return { slug, title: extractTitle(html) || slug };
      });
      return json(out);
    }

    // GET /api/state/:slug -> path like 'state/slug'
    if (apiPath.startsWith('state/') && event.httpMethod === 'GET') {
      const slug = apiPath.replace('state/', '');
      const file = path.join(ROOT, 'states', slug + '.html');
      if (!fs.existsSync(file)) return json({ error: 'not found' }, 404);
      const html = fs.readFileSync(file, 'utf8');
      const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
      const main = m ? m[1].trim() : html;
      return json({ slug, html: main });
    }

    // GET /api/state-json/:slug -> parsed sections as structured JSON
    if (apiPath.startsWith('state-json/') && event.httpMethod === 'GET') {
      const slug = apiPath.replace('state-json/', '');
      const file = path.join(ROOT, 'states', slug + '.html');
      if (!fs.existsSync(file)) return json({ error: 'not found' }, 404);
      const html = fs.readFileSync(file, 'utf8');
      const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
      const mainHtml = m ? m[1].trim() : html;

      // Helper: extract sections by headings inside main (h2 prefered, fall back to section blocks)
      const sections = [];
      // match <section>...</section> blocks and capture inner h2/h3 etc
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
            // pick first url from srcset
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

      return json({ slug, title: pageTitle, sections });
    }

    // GET /api/images/:slug -> path like 'images/slug'
    if (apiPath.startsWith('images/') && event.httpMethod === 'GET') {
      const slug = apiPath.replace('images/', '');
      const dir = path.join(ROOT, 'assets', 'images', slug);
      if (!fs.existsSync(dir)) return json({ error: 'not found' }, 404);
      const items = fs.readdirSync(dir).filter(Boolean);
      return json({ slug, images: items });
    }

    // GET /api/attractions/:slug -> path like 'attractions/slug'
    if (apiPath.startsWith('attractions/') && event.httpMethod === 'GET') {
      const slug = apiPath.replace('attractions/', '');
      const dataFile = path.join(ROOT, 'data', 'attractions.json');
      let mapping = {};
      try { mapping = JSON.parse(fs.readFileSync(dataFile, 'utf8')); } catch (e) {}
      const items = mapping[slug] || [];
      const enriched = items.map(it => {
        if (it.lat && it.lon) {
          const center = `${it.lat},${it.lon}`;
          const osrm = `https://map.project-osrm.org/?z=13&center=${center}&loc=${it.lat},${it.lon}`;
          return { ...it, osrm_url: osrm };
        }
        return it;
      });
      return json({ slug, attractions: enriched });
    }

    // GET /api/contacts -> return stored contacts (if any)
    if (apiPath === 'contacts' && event.httpMethod === 'GET') {
      const contactsFile = path.join(ROOT, 'data', 'contacts.json');
      let arr = [];
      try { arr = JSON.parse(fs.readFileSync(contactsFile, 'utf8')); } catch (e) {}
      return json({ contacts: arr });
    }

    // POST /api/contact -> path 'contact'
    if (apiPath === 'contact' && event.httpMethod === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {};
      const { name, email, message } = body;
      if (!name || !message) return json({ error: 'name and message required' }, 400);
      const contactsFile = path.join(ROOT, 'data', 'contacts.json');
      let arr = [];
      try { arr = JSON.parse(fs.readFileSync(contactsFile, 'utf8')); } catch (e) {}
      const entry = { id: Date.now(), name, email: email || null, message, ts: new Date().toISOString() };
      arr.push(entry);
      fs.writeFileSync(contactsFile, JSON.stringify(arr, null, 2), 'utf8');
      return json({ ok: true, entry }, 201);
    }

    return json({ error: 'unknown api route' }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: 'server error' }, 500);
  }
};
