const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn, exec } = require('child_process');

let mainWindow = null;
let pyProc = null;

function startPythonBackend() {
  if (app.isPackaged) {
    // In production, the backend is bundled in resources/metricut-backend/
    const backendPath = path.join(process.resourcesPath, 'metricut-backend');
    const exeName = 'metricut-backend.exe';
    const fullPath = path.join(backendPath, exeName);
    
    console.log("Starting production backend sidecar at:", fullPath);
    
    pyProc = spawn(fullPath, [], {
      cwd: backendPath,
      env: { ...process.env, PORT: '8000' }
    });
  } else {
    // In development, run python -m uvicorn main:app
    const backendDir = path.join(__dirname, '..', '..', 'backend');
    console.log("Starting development backend sidecar in:", backendDir);
    
    const fs = require('fs');
    let pythonPath = 'python';
    const customCondaPath = 'C:\\Users\\nicol\\anaconda3\\envs\\Chaparro\\python.exe';
    const baseCondaPath = 'C:\\Users\\nicol\\anaconda3\\python.exe';
    if (fs.existsSync(customCondaPath)) {
      pythonPath = customCondaPath;
    } else if (fs.existsSync(baseCondaPath)) {
      pythonPath = baseCondaPath;
    }
    
    pyProc = spawn(pythonPath, ['-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', '8000'], {
      cwd: backendDir,
      shell: true
    });
  }

  pyProc.stdout.on('data', (data) => {
    console.log(`[Python Stdout]: ${data}`);
  });
  pyProc.stderr.on('data', (data) => {
    console.error(`[Python Stderr]: ${data}`);
  });
  pyProc.on('close', (code) => {
    console.log(`Python process closed with code ${code}`);
  });
}

function stopPythonBackend() {
  if (pyProc) {
    console.log("Terminating Python backend process tree...");
    if (process.platform === 'win32') {
      exec(`taskkill /pid ${pyProc.pid} /T /F`, (err) => {
        if (err) console.error("Error running taskkill:", err);
      });
    } else {
      pyProc.kill();
    }
    pyProc = null;
  }
}

function waitForBackend(url, retries, delay) {
  return new Promise((resolve) => {
    const http = require('http');
    let attempt = 0;
    const check = () => {
      attempt++;
      const req = http.get(url, (res) => {
        resolve(true);
      });
      req.on('error', () => {
        if (attempt < retries) {
          setTimeout(check, delay);
        } else {
          console.warn('Backend did not respond after', retries, 'attempts. Loading UI anyway.');
          resolve(false);
        }
      });
      req.setTimeout(2000, () => {
        req.destroy();
        if (attempt < retries) {
          setTimeout(check, delay);
        } else {
          resolve(false);
        }
      });
    };
    check();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    title: "MetriCut - Presupuestos de Mecanizado",
    icon: app.isPackaged
      ? path.join(process.resourcesPath, 'app.asar', 'public', 'logo.png')
      : path.join(__dirname, '..', 'public', 'logo.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      plugins: true
    }
  });

  // Intercept window.open calls to open PDFs and external links in the default web browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      require('electron').shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  // Remove standard browser menu for native look
  mainWindow.removeMenu();

  if (!app.isPackaged) {
    // Dev: load Vite server
    mainWindow.loadURL('http://localhost:5173');
    // Open DevTools in development
    mainWindow.webContents.openDevTools();
  } else {
    // Prod: load static HTML from dist folder
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Manage Electron App lifecycle
app.on('ready', async () => {
  startPythonBackend();
  // Wait up to 15 seconds for the Python backend to be ready
  await waitForBackend('http://127.0.0.1:8000/api/materials', 30, 500);
  createWindow();
});

app.on('window-all-closed', () => {
  stopPythonBackend();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  stopPythonBackend();
});

// Hecho por: Nicolás Cabello Alonso
