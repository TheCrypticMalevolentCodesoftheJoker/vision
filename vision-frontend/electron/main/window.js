import { BrowserWindow } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Ruta al ícono generado desde el logo de la app
const iconPath = path.join(__dirname, '../../public/icon.ico')

/** @returns {BrowserWindow} */
export function createMainWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    icon: iconPath,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      webSecurity: false,
      preload: path.join(__dirname, '../preload/index.js'),
    },
    titleBarStyle: 'default',
    show: false,
  })

  win.once('ready-to-show', () => win.show())

  return win
}
