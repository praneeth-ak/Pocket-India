const fs = require('fs');
const path = require('path');

const STATES_DIR = path.join(__dirname, '..', 'states');

function encodeDest(s){ return encodeURIComponent((s||'').replace(/\s+/g,' ').trim()); }

function processFile(filePath){
  let content = fs.readFileSync(filePath,'utf8');
  const blockRegex = /<div\s+class="attraction-item"[\s\S]*?>[\s\S]*?<\/div>/gi;
  let changed = false;
  content = content.replace(blockRegex, block => {
    const h3m = block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i);
    if (!h3m) return block;
    const title = h3m[1].replace(/<[^>]+>/g,'').trim();
    const dest = encodeDest(title);
    const google = `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
    // replace anchor with class map-button
    const anchorRegex = /<a\b[^>]*>/gi;
    let out = block;
    let am;
    while ((am = anchorRegex.exec(block)) !== null){
      const aTag = am[0];
      if (/\bclass=(?:"|')?[^>]*\bmap-button\b/i.test(aTag)){
        let newATag;
        if (/href=/.test(aTag)){
          newATag = aTag.replace(/href=(?:"|')([^"']*)(?:"|')/i, `href="${google}"`);
        } else {
          newATag = aTag.replace(/>$/,' href="'+google+'">');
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
    console.log('Restored', path.basename(filePath));
  }
}

const files = fs.readdirSync(STATES_DIR).filter(f=> f.endsWith('.html'));
for (const f of files){
  try{ processFile(path.join(STATES_DIR, f)); } catch(e){ console.error('ERR', f, e.message); }
}
console.log('Done');
