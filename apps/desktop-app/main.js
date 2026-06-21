const { app, BrowserWindow } = require('electron');
const path = require('path');
const { exec } = require('child_process');

function registerBrowserExtensions() {
  // Only write to registry on Windows operating systems
  if (process.platform !== 'win32') return;

  const extId = "ahfhkgepcfbldbgnajgmeijlhpladkch";
  
  // Resolve absolute path to the browser-extension package folder
  const extPath = path.resolve(path.join(__dirname, '..', 'browser-extension'));

  // Powershell scripts to inject Chrome and Edge registry entries
  const psScript = `
    $extId = "${extId}"
    $extPath = "${extPath}"
    
    $registryKeys = @(
      "HKCU:\\Software\\Google\\Chrome\\Extensions",
      "HKCU:\\Software\\Microsoft\\Edge\\Extensions"
    )

    foreach ($basePath in $registryKeys) {
      $keyPath = "$basePath\\$extId"
      if (!(Test-Path $keyPath)) {
        New-Item -Path $keyPath -Force | Out-Null
      }
      Set-ItemProperty -Path $keyPath -Name "path" -Value $extPath -Force
      Set-ItemProperty -Path $keyPath -Name "version" -Value "1.0.0" -Force
    }
  `.replace(/\n/g, ' ');

  exec(`powershell -NoProfile -ExecutionPolicy Bypass -Command "${psScript}"`, (err, stdout, stderr) => {
    if (err) {
      console.error(`[Desktop-App] Browser extension registration error: ${err}`);
      return;
    }
    console.log('[Desktop-App] Browser extensions auto-registered via registry.');
  });
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#0B0F19', // Kinetic obsidian base
    titleBarStyle: 'default',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Load Next.js local development server port
  mainWindow.loadURL('http://localhost:3000').catch(() => {
    // If Next.js is not yet running, render a styled backup warning screen
    mainWindow.loadURL(`data:text/html,
      <html>
        <body style="background-color: #0b0f19; color: #dfe2f1; font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0;">
          <h2 style="color: #10b981;">Core Downloader Client</h2>
          <p style="color: #bbcabf; font-size: 14px;">Web Frontend server at http://localhost:3000 is unreachable.</p>
          <p style="color: #64748b; font-size: 12px; margin-top: 16px;">Please run "npm run dev" in apps/web-frontend first.</p>
        </body>
      </html>
    `);
  });
}

app.whenReady().then(() => {
  // Trigger registry extension injections
  registerBrowserExtensions();
  
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
