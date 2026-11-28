const { app, BrowserWindow, session, systemPreferences, shell, Menu } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1360, height: 900, minWidth: 900, minHeight: 620,
    title: 'Zion Photobooth', backgroundColor: '#f2f1f5', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  // Link ra ngoài mở bằng trình duyệt mặc định
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) e.preventDefault(); });
}

app.whenReady().then(async () => {
  // Chỉ cho phép camera (không micro, không quyền khác) với trang của app
  const allow = (perm, details) => perm === 'media' && (!details?.mediaTypes || details.mediaTypes.every(t => t === 'video'));
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb, details) => cb(allow(perm, details)));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => perm === 'media');
  if (process.platform === 'darwin') {
    try { await systemPreferences.askForMediaAccess('camera'); } catch (e) {}
  }
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
