const { app, BrowserWindow, ipcMain, shell, Menu } = require('electron');
const fs = require('fs');
const path = require('path');
const defaults = require('./sources');
const { parseFeed } = require('./parser');

const PER_SOURCE_MAX = 40;
let win;

const userFile = () => path.join(app.getPath('userData'), 'sources.json');
function loadCustom() {
  try { return JSON.parse(fs.readFileSync(userFile(), 'utf8')); } catch { return { custom: [], hidden: [] }; }
}
function saveCustom(d) { fs.writeFileSync(userFile(), JSON.stringify(d, null, 2)); }
function allSources() {
  const u = loadCustom();
  return [...defaults.filter((s) => !u.hidden.includes(s.id)), ...u.custom];
}

async function fetchSource(s) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(s.url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PressReview/1.0',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const articles = parseFeed(await res.text())
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, PER_SOURCE_MAX);
    if (!articles.length) throw new Error('Feed contains no articles');
    return { source: s, articles, error: null };
  } catch (e) {
    const msg = e.name === 'AbortError' ? 'Timed out' : e.message;
    return { source: s, articles: [], error: msg };
  } finally {
    clearTimeout(timer);
  }
}

ipcMain.handle('sources:list', () => allSources());
ipcMain.handle('digest:fetch', async (_e, id) => {
  const list = allSources().filter((s) => !id || s.id === id);
  // Stream each result to the UI as soon as it arrives
  await Promise.all(list.map(async (s) => {
    const r = await fetchSource(s);
    win?.webContents.send('digest:result', r);
  }));
  return true;
});
ipcMain.handle('source:add', (_e, s) => {
  if (!/^https?:\/\//i.test(s.url)) throw new Error('URL must start with http(s)://');
  const u = loadCustom();
  u.custom.push({ id: 'c' + Date.now(), name: s.name, flag: '🌐', lang: s.lang || '', url: s.url });
  saveCustom(u);
  return allSources();
});
ipcMain.handle('source:remove', (_e, id) => {
  const u = loadCustom();
  if (defaults.some((d) => d.id === id)) u.hidden.push(id);
  else u.custom = u.custom.filter((c) => c.id !== id);
  saveCustom(u);
  return allSources();
});
ipcMain.handle('source:reset', () => { saveCustom({ custom: [], hidden: [] }); return allSources(); });
ipcMain.handle('open', (_e, url) => {
  if (/^https?:\/\//i.test(url)) shell.openExternal(url);
});

function createWindow() {
  win = new BrowserWindow({
    width: 1200, height: 800, minWidth: 760, minHeight: 500,
    title: 'Press Review',
    backgroundColor: '#14120f',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true }
  });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
});
app.on('window-all-closed', () => app.quit());
