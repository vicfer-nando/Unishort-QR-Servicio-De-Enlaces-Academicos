/**
 * Input - Campo de entrada accesible del Design System UNL
 * Tipos: text, url, email, datetime-local, password
 * Accesible: label asociado, aria-describedby, aria-invalid, error states
 */

import type { InputHTMLAttributes } from 'react';
import { forwardRef } from 'react';
import styles from './Input.module.css';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Etiqueta visible asociada al input */
  label: string;
  /** Texto de ayuda/hint */
  hint?: string;
  /** Mensaje de error (activa estado error) */
  error?: string;
  /** ID único para asociar label y describedby */
  id?: string;
  /** Indica si el campo es obligatorio */
  required?: boolean;
  /** Texto para screen reader cuando hay error */
  errorId?: string;
  /** Texto para screen reader cuando hay hint */
  hintId?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      id,
      required = false,
      errorId,
      hintId,
      className = '',
      disabled = false,
      'aria-describedby': ariaDescribedBy,
      ...props
    },
    ref
  ) => {
    const generatedId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const generatedErrorId = errorId || `${generatedId}-error`;
    const generatedHintId = hintId || `${generatedId}-hint`;

    const describedBy = [
      error ? generatedErrorId : null,
      hint ? generatedHintId : null,
      ariaDescribedBy,
    ].filter(Boolean).join(' ') || undefined;

    return (
      <div className={`${styles.wrapper} ${error ? styles.hasError : ''}`}>
        <label htmlFor={generatedId} className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true">*</span>}
        </label>

        <input
          ref={ref}
          id={generatedId}
          className={`${styles.input} ${className}`}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          aria-required={required}
          {...props}
        />

        {error && (
          <span
            id={generatedErrorId}
            className={styles.errorText}
            role="alert"
            aria-live="polite"
          >
            {error}
          </span>
        )}

        {hint && !error && (
          <span id={generatedHintId} className={styles.hint}>
            {hint}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;