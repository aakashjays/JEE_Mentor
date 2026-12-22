/**
 * JEE Mentor 2027 — Electron desktop shell.
 * - Dev:  ELECTRON_DEV_URL=http://localhost:5173 npm run desktop
 * - Prod: loads the single-file build in ../dist/index.html (works fully offline)
 * All student progress stays in the app's local user-data folder on this PC.
 */
const { app, BrowserWindow, shell, Menu } = require("electron");
const path = require("path");

const DEV_URL = process.env.ELECTRON_DEV_URL || (process.env.NODE_ENV === "development" ? "http://localhost:5173" : "");
const isDev = !!DEV_URL;

function createWindow() {
  const win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 900,
    minHeight: 620,
    title: "JEE Mentor 2027 — 3D Robot Mentor for JEE Main (NIT CSE, SC)",
    backgroundColor: "#f4f6fb",
    autoHideMenuBar: true,
    icon: path.join(__dirname, "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Keep the app window for the mentor; send lecture/PYQ links to the system browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url);
      return { action: "deny" };
    }
    return { action: "allow" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (!isDev && url.startsWith("file://")) return; // internal navigation only
    if (isDev && url.startsWith(DEV_URL)) return;
    if (/^https?:\/\//i.test(url) && !url.startsWith(DEV_URL)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  if (isDev) {
    win.loadURL(DEV_URL);
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
  return win;
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null); // clean, distraction-free exam-prep window
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
