const fs = require('fs');
const path = require('path');

const STATES_DIR = path.join(__dirname, '..', 'states');

function stripTags(s){ return s.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim(); }

function extractIframe(block){
  const m = block.match(/<iframe[\s\S]*?<\/iframe>/i);
  if (m) return m[0];
  // try map-wrap
  const m2 = block.match(/<div class="map-wrap">[\s\S]*?<iframe[\s\S]*?<\/iframe>[\s\S]*?<\/div>/i);
  return m2 ? m2[0] : '';
}

function buildSection(titles, iframeHtml){
  const lines = [];
  lines.push('    <section>');
  lines.push('      <h2>Top Attractions</h2>');
  lines.push('      <div class="attractions-list">');
  for (const t of titles){
    const dest = encodeURIComponent(t);
    lines.push('        <div class="attraction-item">');
    lines.push(`          <h3>${t}</h3>`);
    lines.push('          <p></p>');
    lines.push(`          <a href="https://www.google.com/maps/dir/?api=1&destination=${dest}" class="map-button" target="_blank" rel="noopener">Get Directions</a>`);
    lines.push('        </div>');
  }
  lines.push('      </div>');
  if (iframeHtml){
    // indent iframeHtml by 6 spaces
    const indented = iframeHtml.split('\n').map(l=> l.trim() ? '      '+l : l).join('\n');
    lines.push('      '+indented.trim());
  }
  lines.push('    </section>');
  return lines.join('\n') + '\n';
}

function processFile(filePath){
  let content = fs.readFileSync(filePath, 'utf8');
  const h2 = '<h2>Top Attractions</h2>';
  let idx = 0;
  let changed = false;
  while (true){
    const pos = content.indexOf(h2, idx);
    if (pos === -1) break;
    // find start of <section before pos
    const start = content.lastIndexOf('<section', pos);
    if (start === -1) break;
    // find end of this section
    const end = content.indexOf('</section>', pos);
    if (end === -1) break;
    const sectionHtml = content.substring(start, end+10);
    // extract list items
    const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
    const titles = [];
    let m;
    while ((m = liRegex.exec(sectionHtml)) !== null){
      const txt = stripTags(m[1]);
      if (txt) titles.push(txt);
    }
    // fallback: if no list items, try to extract lines after h2 separated by <p> or commas
    if (titles.length === 0){
      const afterH2 = sectionHtml.substring(pos, end);
      // try <p> tags
      const pMatch = afterH2.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
      if (pMatch){
        const parts = stripTags(pMatch[1]).split(/,|;|–|-/).map(s=>s.trim()).filter(Boolean);
        titles.push(...parts.slice(0,4));
      }
    }
    if (titles.length === 0){
      // nothing to do
      idx = end+10;
      continue;
    }
    const iframeHtml = extractIframe(sectionHtml);
    const newSection = buildSection(titles, iframeHtml);
    content = content.slice(0, start) + newSection + content.slice(end+10);
    changed = true;
    idx = start + newSection.length;
  }
  if (changed){
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Updated', path.basename(filePath));
  }
}

const files = fs.readdirSync(STATES_DIR).filter(f=> f.endsWith('.html'));
for (const f of files){
  try{ processFile(path.join(STATES_DIR, f)); }catch(e){ console.error('ERR', f, e.message); }
}

console.log('Done.');
