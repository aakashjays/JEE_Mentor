// Minimal, safe bridge: the renderer only learns whether it runs as the desktop app.
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("jeeMentorDesktop", {
  isDesktopApp: true,
  platform: process.platform,
});
