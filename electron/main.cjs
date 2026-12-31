const { app, BrowserWindow, shell } = require('electron');
const path = require('node:path');

const APP_ID = 'com.samadaisolutions.skillproofai';

if (process.platform === 'win32') {
  app.setAppUserModelId(APP_ID);
}
app.setName('SkillProof AI');

function createMainWindow() {
  const iconPath = path.join(__dirname, '../build/icon.ico');

  const win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    title: 'SkillProof AI',
    icon: iconPath,
    backgroundColor: '#060913',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.once('ready-to-show', () => {
    win.show();
  });

  // Open external links (WhatsApp, mailto, external docs) in default OS app
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  win.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('mailto:') || url.startsWith('https://wa.me/')) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  const devUrl = process.env.ELECTRON_START_URL;
  if (devUrl) {
    win.loadURL(devUrl);
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createMainWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
