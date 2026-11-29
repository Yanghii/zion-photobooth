// Cầu nối an toàn giữa giao diện và máy ảnh / thư mục / máy in (chỉ có trong app máy tính)
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('zionDesktop', {
  platform: process.platform,
  detect: () => ipcRenderer.invoke('cam:detect'),
  liveStart: () => ipcRenderer.invoke('cam:liveStart'),
  liveStop: () => ipcRenderer.invoke('cam:liveStop'),
  capture: () => ipcRenderer.invoke('cam:capture'),
  onFrame: cb => ipcRenderer.on('cam:frame', (e, bytes) => cb(bytes)),
  onLiveEnd: cb => ipcRenderer.on('cam:liveEnd', () => cb()),
  pickFolder: () => ipcRenderer.invoke('folder:pick'),
  watch: dir => ipcRenderer.invoke('folder:watch', dir),
  onFolderNew: cb => ipcRenderer.on('folder:new', (e, msg) => cb(msg)),
  printers: () => ipcRenderer.invoke('print:list'),
  print: opts => ipcRenderer.invoke('print:image', opts),
});
