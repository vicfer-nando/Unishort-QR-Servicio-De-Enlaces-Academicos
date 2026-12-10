/**
 * Button - Botón reutilizable del Design System UNL
 * Variantes: primary, secondary, destructive, ghost
 * Tamaños: sm, md, lg
 * Accesible: focus-visible, aria-loading, disabled state
 */

import type { ButtonHTMLAttributes } from 'react';
import { forwardRef } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Variante visual del botón */
  variant?: ButtonVariant;
  /** Tamaño del botón */
  size?: ButtonSize;
  /** Estado de carga (muestra spinner) */
  isLoading?: boolean;
  /** Ancho completo (útil en móvil) */
  fullWidth?: boolean;
  /** Texto para screen readers cuando solo hay icono */
  ariaLabel?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: styles.primary,
  secondary: styles.secondary,
  destructive: styles.destructive,
  ghost: styles.ghost,
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      disabled,
      children,
      ariaLabel,
      className = '',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type="button"
        className={`${styles.button} ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? styles.fullWidth : ''} ${isLoading ? styles.loading : ''} ${className}`}
        disabled={isDisabled}
        aria-busy={isLoading}
        aria-disabled={isDisabled}
        aria-label={ariaLabel}
        {...props}
      >
        {isLoading && (
          <span className={styles.spinner} aria-hidden="true" />
        )}
        <span className={isLoading ? styles.loadingText : ''}>
          {children}
        </span>
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;