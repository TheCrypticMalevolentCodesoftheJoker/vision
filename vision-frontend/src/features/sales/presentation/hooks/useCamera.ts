import { useEffect, useState, useCallback } from 'react'
import type { CameraDevice } from '@shared/types/api.types'

export function useCamera() {
  const [cameras, setCameras] = useState<CameraDevice[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [permissionDenied, setPermissionDenied] = useState(false)

  const enumerateCameras = useCallback(async (): Promise<CameraDevice[]> => {
    const devices = await navigator.mediaDevices.enumerateDevices()
    return devices
      .filter((d) => d.kind === 'videoinput')
      .map((d, i) => ({
        id: d.deviceId,
        label: d.label || `Cámara ${i + 1}`,
        type: 'usb' as const,
      }))
  }, [])

  const selectCamera = useCallback(async (id: string) => {
    setSelected(id)
    if (window.electronAPI?.camera?.save) {
      try {
        await window.electronAPI.camera.save(id)
      } catch (err) {
        console.error('Failed to save selected camera:', err)
      }
    }
  }, [])

  useEffect(() => {
    let mounted = true

    async function init() {
      // Pedir permiso de cámara para que enumerateDevices devuelva labels reales
      let permStream: MediaStream | null = null
      try {
        permStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      } catch (err) {
        if (mounted) {
          setPermissionDenied(true)
        }
      }

      if (window.electronAPI?.camera) {
        try {
          const [list, saved] = await Promise.all([
            window.electronAPI.camera.list(),
            window.electronAPI.camera.getSaved(),
          ])
          if (!mounted) {
            if (permStream) permStream.getTracks().forEach((t) => t.stop())
            return
          }
          // Combinar con mediaDevices para incluir cámaras virtuales (Iriun, etc.)
          const mediaCameras = await enumerateCameras()
          const electronIds = new Set(list.map((c) => c.id))
          const extras = mediaCameras.filter((c) => !electronIds.has(c.id))
          const merged = [...list, ...extras]
          setCameras(merged)
          setSelected(saved ?? merged[0]?.id ?? null)
          setLoading(false)
          if (permStream) permStream.getTracks().forEach((t) => t.stop())
          return
        } catch {
          // Fall through to mediaDevices
        }
      }

      try {
        const mediaCameras = await enumerateCameras()
        if (mounted) {
          setCameras(mediaCameras)
          setSelected(mediaCameras[0]?.id ?? null)
        }
      } catch (err) {
        console.error('Failed to enumerate cameras:', err)
      } finally {
        if (mounted) {
          setLoading(false)
        }
        if (permStream) {
          permStream.getTracks().forEach((t) => t.stop())
        }
      }
    }

    init()

    return () => {
      mounted = false
    }
  }, [enumerateCameras])

  return {
    cameras,
    selected,
    selectCamera,
    loading,
    hasCamera: cameras.length > 0,
    permissionDenied,
  }
}