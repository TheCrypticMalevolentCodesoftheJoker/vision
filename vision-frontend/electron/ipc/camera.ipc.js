import { ipcMain } from 'electron'

const AI_SERVER_URL = 'http://localhost:8765'

export function registerCameraHandlers(store) {
  ipcMain.handle('camera:list', async () => {
    try {
      const res = await fetch(`${AI_SERVER_URL}/cameras`)
      if (!res.ok) return []
      return await res.json()
    } catch {
      return []
    }
  })

  ipcMain.handle('camera:getSaved', () => {
    return store.get('selectedCamera', null)
  })

  ipcMain.handle('camera:save', (_, cameraId) => {
    store.set('selectedCamera', cameraId)
    return true
  })
}
