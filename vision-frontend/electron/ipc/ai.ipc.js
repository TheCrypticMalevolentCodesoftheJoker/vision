import { ipcMain } from 'electron'

const AI_SERVER_URL = 'http://localhost:8765'

export function registerAiHandlers() {
  ipcMain.handle('ai:health', async () => {
    try {
      const res = await fetch(`${AI_SERVER_URL}/health`)
      if (!res.ok) return { ok: false, device: 'CPU' }
      const data = await res.json()
      return { ok: true, device: data.device || 'CPU' }
    } catch {
      return { ok: false, device: 'CPU' }
    }
  })

  ipcMain.handle('ai:detect', async (_, frameData) => {
    try {
      const res = await fetch(`${AI_SERVER_URL}/detect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frame: frameData }),
      })
      if (!res.ok) return { detections: [] }
      return await res.json()
    } catch {
      return { detections: [] }
    }
  })
}
