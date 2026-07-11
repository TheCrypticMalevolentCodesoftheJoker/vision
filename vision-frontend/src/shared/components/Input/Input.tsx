import type { InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import styles from './Input.module.scss'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, className = '', ...rest }, ref) => {
    return (
      <div className={styles.wrapper}>
        {label && <label className={styles.label}>{label}</label>}
        <input
          ref={ref}
          className={`${styles.input} ${error ? styles.hasError : ''} ${className}`}
          {...rest}
        />
        {error && <span className={styles.error}>{error}</span>}
      </div>
    )
  }
)
Input.displayName = 'Input'
