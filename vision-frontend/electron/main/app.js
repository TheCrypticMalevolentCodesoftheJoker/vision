import { app } from 'electron'
import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/** @type {import('child_process').ChildProcess | null} */
let pythonProcess = null

export function spawnAiServer() {
  const isDev = !app.isPackaged

  const serverPath = isDev
    ? path.join(__dirname, '../../../vision-ai/api/server.py')
    : path.join(process.resourcesPath, 'vision-ai-server.exe')

  try {
    if (isDev) {
      const aiRoot = path.resolve(__dirname, '../../../vision-ai')
      pythonProcess = spawn('python', ['-m', 'api.server'], {
        cwd: aiRoot,
        detached: false,
        stdio: 'pipe',
        env: { ...process.env, PYTHONPATH: aiRoot },
      })
    } else {
      pythonProcess = spawn(serverPath, [], {
        detached: false,
        stdio: 'pipe',
      })
    }

    pythonProcess.on('error', (err) => {
      console.warn('[AI Server] No se pudo iniciar el servidor YOLO:', err.message)
      pythonProcess = null
    })

    pythonProcess.stdout?.on('data', (data) => {
      console.log('[AI Server]', data.toString().trim())
    })

    pythonProcess.stderr?.on('data', (data) => {
      console.warn('[AI Server]', data.toString().trim())
    })
  } catch (err) {
    console.warn('[AI Server] Error al iniciar:', err)
  }
}

export function killAiServer() {
  if (pythonProcess) {
    pythonProcess.kill()
    pythonProcess = null
  }
}
