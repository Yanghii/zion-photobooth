const { app, BrowserWindow, session, systemPreferences, shell, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn, execFile } = require('child_process');

/* ---------- Cửa sổ chính ---------- */
function createWindow() {
  const win = new BrowserWindow({
    width: 1360, height: 900, minWidth: 900, minHeight: 620,
    title: 'Zion Photobooth', backgroundColor: '#f1eaff', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js') },
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) e.preventDefault(); });
  win.on('closed', () => { stopLive(); if (watcher) watcher.close(); });
}

/* ---------- Máy ảnh Canon qua gphoto2 ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
function gphotoBin() {
  const cands = [process.env.ZION_GPHOTO2, '/opt/homebrew/bin/gphoto2', '/usr/local/bin/gphoto2', '/usr/bin/gphoto2'].filter(Boolean);
  return cands.find(p => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } }) || null;
}
// macOS tự giữ máy ảnh bằng tiến trình PTPCamera/ptpcamerad; phải tắt để gphoto2 dùng được
function freeCamera() {
  return new Promise(res => { if (process.platform !== 'darwin') return res(); execFile('/usr/bin/killall', ['-9', 'PTPCamera', 'ptpcamerad'], () => res()); });
}
function run(bin, args, timeout = 20000) {
  return new Promise((res, rej) => {
    execFile(bin, args, { timeout, maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) { const msg = (stderr || err.message || '').toString().split('\n').filter(Boolean).slice(-2).join(' '); rej(new Error(msg || 'gphoto2 lỗi')); }
      else res(stdout.toString());
    });
  });
}
let live = null, liveSender = null;
function stopLive() {
  return new Promise(res => {
    if (!live) return res();
    const p = live; live = null;
    const t = setTimeout(() => { try { p.kill('SIGKILL'); } catch (e) {} res(); }, 2500);
    p.once('exit', () => { clearTimeout(t); setTimeout(res, 250); });
    try { p.kill('SIGINT'); } catch (e) { clearTimeout(t); res(); }
  });
}
ipcMain.handle('cam:detect', async () => {
  const bin = gphotoBin(); if (!bin) return { ok: false, reason: 'nogphoto' };
  await stopLive(); await freeCamera(); await sleep(300);
  try {
    const out = await run(bin, ['--auto-detect'], 10000);
    const lines = out.split('\n').slice(2).map(l => l.trim()).filter(Boolean);
    if (!lines.length) return { ok: false, reason: 'nocamera' };
    return { ok: true, model: lines[0].replace(/\s+usb:.*$/i, '').trim() };
  } catch (e) { return { ok: false, reason: 'error', message: e.message }; }
});
ipcMain.handle('cam:liveStart', async (e) => {
  const bin = gphotoBin(); if (!bin) return false;
  await stopLive(); await freeCamera();
  liveSender = e.sender;
  const p = spawn(bin, ['--stdout', '--capture-movie'], { stdio: ['ignore', 'pipe', 'ignore'] });
  live = p;
  let buf = Buffer.alloc(0), last = 0;
  const SOI = Buffer.from([0xff, 0xd8]), EOI = Buffer.from([0xff, 0xd9]);
  p.stdout.on('data', chunk => {
    buf = Buffer.concat([buf, chunk]);
    for (;;) {
      const s = buf.indexOf(SOI); if (s < 0) { buf = Buffer.alloc(0); break; }
      const en = buf.indexOf(EOI, s + 2); if (en < 0) { if (s > 0) buf = buf.subarray(s); break; }
      const frame = buf.subarray(s, en + 2); buf = buf.subarray(en + 2);
      const now = Date.now();
      if (now - last > 50 && liveSender && !liveSender.isDestroyed()) { last = now; liveSender.send('cam:frame', new Uint8Array(frame)); }
    }
    if (buf.length > 8 * 1024 * 1024) buf = Buffer.alloc(0);
  });
  p.on('exit', () => { if (live === p) { live = null; if (liveSender && !liveSender.isDestroyed()) liveSender.send('cam:liveEnd'); } });
  return true;
});
ipcMain.handle('cam:liveStop', () => stopLive());
ipcMain.handle('cam:capture', async () => {
  const bin = gphotoBin(); if (!bin) throw new Error('Chưa cài gphoto2');
  await stopLive(); await freeCamera();
  const f = path.join(os.tmpdir(), `zion-shot-${Date.now()}.jpg`);
  await run(bin, ['--capture-image-and-download', '--filename', f, '--force-overwrite'], 30000);
  // Máy có thể lưu cả RAW + JPEG: lấy file JPEG vừa tải
  let file = f;
  if (!fs.existsSync(file)) { const dir = path.dirname(f), base = path.basename(f, '.jpg'); const m = fs.readdirSync(dir).find(n => n.startsWith(base) && /\.jpe?g$/i.test(n)); if (m) file = path.join(dir, m); }
  const data = fs.readFileSync(file); fs.unlink(file, () => {});
  return new Uint8Array(data);
});

/* ---------- Thư mục ảnh (EOS Utility, Lightroom tether…) ---------- */
let watcher = null;
function waitStable(file) {
  return new Promise(res => { let prev = -1, same = 0, tries = 0;
    const tick = () => { tries++; let size = -1; try { size = fs.statSync(file).size; } catch (e) {}
      if (size > 0 && size === prev) same++; else same = 0; prev = size;
      if (same >= 2 || tries > 60) return res(size > 0 ? fs.readFileSync(file) : null);
      setTimeout(tick, 250); };
    tick(); });
}
ipcMain.handle('folder:pick', async () => { const r = await dialog.showOpenDialog({ title: 'Chọn thư mục máy ảnh lưu ảnh', properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? null : r.filePaths[0]; });
ipcMain.handle('folder:watch', (e, dir) => {
  if (watcher) { watcher.close(); watcher = null; }
  if (!dir || !fs.existsSync(dir)) return false;
  const seen = new Set(fs.readdirSync(dir)), sender = e.sender;
  watcher = fs.watch(dir, (ev, name) => {
    if (!name || seen.has(name) || !/\.(jpe?g|png)$/i.test(name)) return;
    seen.add(name);
    waitStable(path.join(dir, name)).then(buf => { if (buf && !sender.isDestroyed()) sender.send('folder:new', { name, data: new Uint8Array(buf) }); });
  });
  return true;
});

/* ---------- Máy in (DNP…) in thẳng không qua hộp thoại ---------- */
ipcMain.handle('print:list', async (e) => {
  try { return (await e.sender.getPrintersAsync()).map(p => ({ name: p.name, display: p.displayName || p.name, isDefault: !!p.isDefault })); } catch (err) { return []; }
});
ipcMain.handle('print:image', async (e, { dataUrl, deviceName, wIn, hIn, copies }) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zion-print-'));
  const img = path.join(tmp, 'photo.jpg');
  fs.writeFileSync(img, Buffer.from(dataUrl.split(',')[1], 'base64'));
  const html = path.join(tmp, 'print.html');
  fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>@page{size:${wIn}in ${hIn}in;margin:0}html,body{margin:0;padding:0;background:#fff}
    img{display:block;width:${wIn}in;height:${hIn}in;object-fit:contain}</style></head><body><img src="photo.jpg"></body></html>`);
  const win = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  try {
    await win.loadFile(html);
    await win.webContents.executeJavaScript('new Promise(r=>{const i=document.images[0];if(i.complete)r();else i.onload=r})');
    if (process.env.ZION_PRINT_DRYRUN) { // dùng khi kiểm thử: xuất PDF thay vì in
      const pdf = await win.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true });
      const out = path.join(process.env.ZION_PRINT_DRYRUN, `print-${Date.now()}.pdf`); fs.writeFileSync(out, pdf);
      return { ok: true, dryrun: out };
    }
    return await new Promise(res => win.webContents.print({
      silent: !!deviceName, deviceName: deviceName || undefined, printBackground: true, copies: Math.max(1, copies | 0),
      margins: { marginType: 'none' }, pageSize: { width: Math.round(wIn * 25400), height: Math.round(hIn * 25400) },
    }, (ok, err) => res({ ok, err: ok ? '' : String(err || '') })));
  } finally { win.destroy(); fs.rm(tmp, { recursive: true, force: true }, () => {}); }
});

/* ---------- Khởi động ---------- */
app.whenReady().then(async () => {
  const allow = (perm, details) => perm === 'media' && (!details?.mediaTypes || details.mediaTypes.every(t => t === 'video'));
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb, details) => cb(allow(perm, details)));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => perm === 'media');
  if (process.platform === 'darwin') { try { await systemPreferences.askForMediaAccess('camera'); } catch (e) {} }
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { stopLive(); if (process.platform !== 'darwin') app.quit(); });
