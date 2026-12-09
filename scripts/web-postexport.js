// Runs after `expo export --platform web` (see package.json "export:web").
// Makes dist/ work from any folder on a static host and adds home-screen (PWA) tags.
const fs = require('fs');
const path = require('path');
const dist = path.join(__dirname, '..', 'dist');

// 1. Asset and chunk URLs become relative, resolved against a <base> of the folder the page was opened from.
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk(dist).filter((f) => f.endsWith('.js'))) {
  const s = fs.readFileSync(f, 'utf8');
  const t = s.replace(/"\/_expo\/static\//g, '"_expo/static/').replace(/"\/assets\/node_modules\//g, '"assets/node_modules/')
    // Lazy route chunks resolve against the page folder (the <base>), not the current route path.
    .replace(/url:location\.origin\+location\.pathname/g, 'url:document.baseURI');
  if (t !== s) fs.writeFileSync(f, t);
}

// 2. Some static hosts reserve names that start with "_": move _expo/static/js/web/* to js/ and drop leading "_".
const jsDir = path.join(dist, '_expo', 'static', 'js', 'web');
if (fs.existsSync(jsDir)) {
  const renames = fs.readdirSync(jsDir).map((n) => [n, n.replace(/^_+/, '')]);
  fs.mkdirSync(path.join(dist, 'js'), { recursive: true });
  for (const [from, to] of renames) fs.renameSync(path.join(jsDir, from), path.join(dist, 'js', to));
  fs.rmSync(path.join(dist, '_expo'), { recursive: true, force: true });
  const files = walk(dist).filter((f) => f.endsWith('.js') || f.endsWith('.html'));
  for (const f of files) {
    let s = fs.readFileSync(f, 'utf8');
    for (const [from, to] of renames) s = s.split('_expo/static/js/web/' + from).join('js/' + to);
    fs.writeFileSync(f, s);
  }
}

// 3. index.html: base folder, route reset, PWA tags.
const f = path.join(dist, 'index.html');
let html = fs.readFileSync(f, 'utf8');
if (!html.includes('id="yk-boot"')) {
  const boot = `<script id="yk-boot">(function(){try{var h=location.href.split(/[?#]/)[0];var dir=h.slice(0,h.lastIndexOf('/')+1);var b=document.createElement('base');b.href=dir;document.head.appendChild(b);var p=location.pathname;if(!/^\\/(live|create|me|user)?(\\/[\\w-]+)?$/.test(p))history.replaceState(null,'','/'+location.search)}catch(e){}})()</script>`;
  const pwa = [
    '<link rel="manifest" href="manifest.json">',
    '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">',
    '<meta name="theme-color" content="#FF4F2E">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-title" content="YAKKIT">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<meta name="claude:search" content="YAKKIT, a social app with a full-screen vertical short-video feed and live streaming rooms. Swipe clips, like, comment, follow creators, post your own video, and join live rooms with chat and virtual gifts. Dark video screens with coral and sun-yellow accents.">',
  ].join('');
  html = html.replace('<head>', '<head>' + boot).replace('</title>', '</title>' + pwa);
  html = html.replace(/src="\/js\//g, 'src="js/').replace('href="/favicon.ico"', 'href="favicon.ico"');
  html = html.replace('content="width=device-width, initial-scale=1, shrink-to-fit=no"', 'content="width=device-width, initial-scale=1, viewport-fit=cover"');
}
fs.writeFileSync(f, html);
console.log('post-export done');
