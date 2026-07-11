import { useState, useCallback } from 'react'
import type { ConfirmVariant } from '@shared/components/ConfirmModal/ConfirmModal'

interface ConfirmOptions {
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: ConfirmVariant
}

interface ConfirmState extends ConfirmOptions {
  open: boolean
  resolve: ((value: boolean) => void) | null
}

const INITIAL: ConfirmState = {
  open: false,
  title: '',
  resolve: null,
}

/**
 * Hook para mostrar un modal de confirmación de forma imperativa.
 *
 * Uso:
 *   const { confirm, confirmModalProps } = useConfirm()
 *   // renderizar: <ConfirmModal {...confirmModalProps} />
 *
 *   const ok = await confirm({ title: '¿Eliminar?', variant: 'danger' })
 *   if (ok) deleteItem()
 */
export function useConfirm() {
  const [state, setState] = useState<ConfirmState>(INITIAL)

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setState({ ...options, open: true, resolve })
    })
  }, [])

  const handleConfirm = useCallback(() => {
    state.resolve?.(true)
    setState(INITIAL)
  }, [state])

  const handleCancel = useCallback(() => {
    state.resolve?.(false)
    setState(INITIAL)
  }, [state])

  return {
    confirm,
    confirmModalProps: {
      open:         state.open,
      title:        state.title,
      message:      state.message,
      confirmLabel: state.confirmLabel,
      cancelLabel:  state.cancelLabel,
      variant:      state.variant,
      onConfirm:    handleConfirm,
      onCancel:     handleCancel,
    },
  }
}
