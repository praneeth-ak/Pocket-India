const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const STATES_DIR = path.join(ROOT, 'states');
const DATA_FILE = path.join(ROOT, 'data', 'attractions.json');

function loadAttractions(){
  try{ return JSON.parse(fs.readFileSync(DATA_FILE,'utf8')); }catch(e){ return {}; }
}

function slugFromFilename(fname){ return path.basename(fname, '.html'); }

function normalize(s){ return (s||'').toString().toLowerCase().replace(/[\s\-–—]+/g,' ').replace(/[.,()']/g,'').trim(); }

function buildOsrmUrl(lat, lon){
  // center + loc for preview
  return `https://map.project-osrm.org/?z=13&center=${lat},${lon}&loc=${lat},${lon}`;
}

function buildOsmSearch(name){
  return 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(name);
}

function processFile(filePath, mapping){
  let content = fs.readFileSync(filePath,'utf8');
  const slug = slugFromFilename(filePath);
  const attractions = mapping[slug] || [];
  // Build lookup by normalized name
  const lookup = {};
  for (const a of attractions){
    const key = normalize(a.name);
    lookup[key] = a;
  }

  // Find all attraction-item blocks and replace the href inside the anchor with class map-button
  const blockRegex = /<div\s+class="attraction-item"[\s\S]*?>[\s\S]*?<\/div>/gi;
  let changed = false;
  content = content.replace(blockRegex, block => {
    // extract title from h3
    const h3m = block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i);
    if (!h3m) return block;
    const title = h3m[1].replace(/<[^>]+>/g,'').trim();
    const n = normalize(title);
    let newHref = null;
    if (lookup[n]){
      const a = lookup[n];
      if (a.lat && a.lon) newHref = buildOsrmUrl(a.lat, a.lon);
    }
    if (!newHref){
      // try substring match
      for (const key in lookup){
        if (key.includes(n) || n.includes(key) || key.includes(n.split(' ')[0])){
          const a = lookup[key];
          if (a.lat && a.lon){ newHref = buildOsrmUrl(a.lat, a.lon); break; }
        }
      }
    }
    if (!newHref) newHref = buildOsmSearch(title);

    // replace href on the anchor that has class map-button (attribute order may vary)
    const anchorRegex = /<a\b[^>]*>/gi;
    let out = block;
    let am;
    while ((am = anchorRegex.exec(block)) !== null){
      const aTag = am[0];
      if (/\bclass=(?:"|')?[^>]*\bmap-button\b/i.test(aTag)){
        // replace or add href attribute
        let newATag;
        if (/href=/.test(aTag)){
          newATag = aTag.replace(/href=(?:"|')([^"']*)(?:"|')/i, `href="${newHref}"`);
        } else {
          // insert href before closing '>'
          newATag = aTag.replace(/>$/,' href="'+newHref+'">');
        }
        out = out.replace(aTag, newATag);
        changed = true;
        break;
      }
    }
    return out;
  });

  if (changed){
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Patched', path.basename(filePath));
  }
}

function main(){
  const mapping = loadAttractions();
  const files = fs.readdirSync(STATES_DIR).filter(f=> f.endsWith('.html'));
  for (const f of files){
    try{ processFile(path.join(STATES_DIR, f), mapping); } catch(e){ console.error('ERR', f, e.message); }
  }
  console.log('Done.');
}

main();
