import { useRef, useState, useEffect } from 'react'
import { Upload, ImageIcon } from 'lucide-react'
import { productsRepository } from '../../infrastructure/repositories/productsRepository'
import styles from './ProductImageUpload.module.scss'

interface Props {
  currentUrl?: string
  onUploaded: (url: string) => void
}

export function ProductImageUpload({ currentUrl, onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(currentUrl ?? '')
  const [error, setError] = useState('')

  // Sync preview when currentUrl changes (e.g. modal opens for different product)
  useEffect(() => {
    setPreview(currentUrl ?? '')
    setError('')
  }, [currentUrl])

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Solo se aceptan imágenes (JPG, PNG, WebP, GIF)')
      return
    }
    setError('')
    setUploading(true)
    try {
      const { upload_url, image_url } = await productsRepository.getUploadUrl(file.name, file.type)
      await productsRepository.uploadImageToS3(upload_url, file)
      setPreview(image_url)
      onUploaded(image_url)
    } catch {
      setError('Error al subir la imagen. Intenta de nuevo.')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className={styles.wrapper}>
      {preview ? (
        <div className={styles.previewWrap} onClick={() => inputRef.current?.click()}>
          <img src={preview} className={styles.preview} alt="Producto" />
          <div className={styles.previewOverlay}>
            <Upload size={18} />
            <span>Cambiar imagen</span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={styles.dropzone}
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          {uploading ? (
            <span className={styles.spinner} />
          ) : (
            <ImageIcon size={28} className={styles.icon} />
          )}
          <span className={styles.label}>{uploading ? 'Subiendo...' : 'Subir imagen'}</span>
          <span className={styles.hint}>JPG, PNG, WebP, GIF — haz clic o arrastra</span>
        </button>
      )}
      {error && <p className={styles.error}>{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/bmp"
        hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = '' }}
      />
    </div>
  )
}

