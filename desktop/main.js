// MedDesp Quiz — versão para computador (Electron). Carrega a mesma app offline de www/.
const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, nativeImage, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const ICONE = path.join(__dirname, '..', 'build', 'icon.png');
let janela = null, bandeja = null, sair = false;
const cfgPath = () => path.join(app.getPath('userData'), 'lembrete.json');
let cfg = { on: false, h: '07:00', ultimo: '' };
try { cfg = Object.assign(cfg, JSON.parse(fs.readFileSync(cfgPath(), 'utf8'))); } catch (e) {}
const guardar = () => { try { fs.writeFileSync(cfgPath(), JSON.stringify(cfg)); } catch (e) {} };

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', mostrar);
if (process.platform === 'win32') app.setAppUserModelId('ao.meddesp.quiz');

function criarJanela() {
  janela = new BrowserWindow({
    width: 1100, height: 820, minWidth: 380, minHeight: 560,
    title: 'MedDesp Quiz', icon: ICONE, autoHideMenuBar: true, backgroundColor: '#0f3d3e', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  janela.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  janela.once('ready-to-show', () => { if (!process.argv.includes('--oculto')) janela.show(); });
  // links externos abrem no browser do sistema
  janela.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  janela.webContents.on('will-navigate', (e, url) => { if (/^https?:/.test(url)) { e.preventDefault(); shell.openExternal(url); } });
  // fechar a janela mantém a app na bandeja enquanto o lembrete estiver ativo
  janela.on('close', (e) => {
    if (!sair && cfg.on) {
      e.preventDefault(); janela.hide();
      if (!cfg.avisoBandeja) { cfg.avisoBandeja = true; guardar(); notificar('MedDesp Quiz continua ativo', 'Fica na bandeja do sistema para te lembrar do desafio diário.'); }
    }
  });
}
function mostrar() { if (!janela) criarJanela(); janela.show(); if (janela.isMinimized()) janela.restore(); janela.focus(); }
function notificar(titulo, corpo) {
  if (!Notification.isSupported()) return;
  const n = new Notification({ title: titulo, body: corpo, icon: ICONE });
  n.on('click', mostrar); n.show();
}
function criarBandeja() {
  bandeja = new Tray(nativeImage.createFromPath(ICONE).resize({ width: 16, height: 16 }));
  bandeja.setToolTip('MedDesp Quiz');
  bandeja.setContextMenu(Menu.buildFromTemplate([
    { label: 'Abrir MedDesp Quiz', click: mostrar },
    { type: 'separator' },
    { label: 'Sair', click: () => { sair = true; app.quit(); } }
  ]));
  bandeja.on('click', mostrar);
}
// verificação do lembrete diário (a cada 30 s)
function hojeLocal() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
setInterval(() => {
  if (!cfg.on) return;
  const d = new Date(), hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (hm >= cfg.h && cfg.ultimo !== hojeLocal()) {
    // só dispara perto da hora marcada (até 2 h depois), para não avisar ao ligar o PC à noite
    const [h, m] = cfg.h.split(':').map(Number), alvo = h * 60 + m, agora = d.getHours() * 60 + d.getMinutes();
    cfg.ultimo = hojeLocal(); guardar();
    if (agora - alvo <= 120) notificar('MedDesp Quiz', 'Desafio do dia: 20 questões + 30 min de leitura do tema.');
  }
}, 30000);

ipcMain.handle('lembrete:set', (_e, c) => {
  cfg.on = !!(c && c.on); if (c && /^\d{2}:\d{2}$/.test(c.h)) cfg.h = c.h;
  guardar();
  // arrancar com o sistema (oculto) quando o lembrete está ativo — Windows e macOS
  try { app.setLoginItemSettings({ openAtLogin: cfg.on, args: ['--oculto'] }); } catch (e) {}
  return { ok: true, notificacoes: Notification.isSupported() };
});

app.whenReady().then(() => { criarJanela(); criarBandeja(); });
app.on('activate', mostrar);
app.on('before-quit', () => { sair = true; });
app.on('window-all-closed', () => { if (!cfg.on) app.quit(); });
