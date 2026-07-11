import { ipcMain, app } from 'electron'
import { registerCameraHandlers } from './camera.ipc.js'
import { registerAiHandlers } from './ai.ipc.js'

let store = null

async function getStore() {
  if (!store) {
    const { default: Store } = await import('electron-store')
    store = new Store({ name: 'vision-config' })
  }
  return store
}

export async function registerIpcHandlers() {
  const s = await getStore()

  registerCameraHandlers(s)
  registerAiHandlers()

  ipcMain.handle('app:getVersion', () => app.getVersion())

  ipcMain.handle('app:getSettings', () => {
    return {
      apiBaseUrl: s.get('apiBaseUrl', ''),
      cognitoUserPoolId: s.get('cognitoUserPoolId', ''),
      cognitoClientId: s.get('cognitoClientId', ''),
      selectedCamera: s.get('selectedCamera', null),
    }
  })

  ipcMain.handle('app:saveSettings', (_, settings) => {
    Object.entries(settings).forEach(([key, value]) => {
      s.set(key, value)
    })
    return true
  })
}
