// After `expo export --platform web`: if the page is opened at a path the app
// doesn't know (e.g. /index.html on a static host), reset it to "/" before the app boots.
const fs = require('fs');
const f = require('path').join(__dirname, '..', 'dist', 'index.html');
let html = fs.readFileSync(f, 'utf8');
const fix = `<script>try{var p=location.pathname;if(!/^\\/(live|create|me|user)?(\\/[\\w-]+)?$/.test(p))history.replaceState(null,'','/'+location.search)}catch(e){}</script>`;
if (!html.includes('history.replaceState')) html = html.replace('<head>', '<head>' + fix);
fs.writeFileSync(f, html);
console.log('patched', f);
