const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const [,, name, outFile, fps='30', only] = process.argv; const root = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => console.log('[page]', m.text())); p.on('pageerror', e => console.log('[err]', e.message));
  await p.route('http://local/**', r => { const f = path.join(root, decodeURIComponent(new URL(r.request().url()).pathname)); const ext = path.extname(f);
    const ct = { '.json': 'application/json', '.js': 'text/javascript', '.html': 'text/html', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' }[ext] || 'application/octet-stream';
    fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: ct }) : r.fulfill({ status: 404 }); });
  await p.goto('http://local/index.html'); await p.waitForFunction('window.ready');
  const dur = await p.evaluate(n => window.init(n), name);
  const tl = await p.evaluate(() => window.timeline()); if (tl) fs.writeFileSync(path.join(root, 'out', name + '_tl.json'), JSON.stringify(tl));
  if (only) { for (const t of only.split(',')) { const d = await p.evaluate(t => window.frame(t), +t); fs.writeFileSync(`${outFile}_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64')); } await b.close(); return; }
  const n = Math.round(dur * fps); const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium', outFile]);
  const t0 = Date.now();
  for (let i = 0; i < n; i++) { const d = await p.evaluate(t => window.frame(t), i / fps); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (i % 60 === 0) console.log(name, i, '/', n, ((Date.now()-t0)/1000).toFixed(0)+'s'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', outFile);
})();
