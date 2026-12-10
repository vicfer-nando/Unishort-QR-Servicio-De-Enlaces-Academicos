/**
 * Spinner - Indicador de carga accesible del Design System UNL
 * Tamaños: sm, md, lg
 * Respeta prefers-reduced-motion
 */

import type { HTMLAttributes } from 'react';
import styles from './Spinner.module.css';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  /** Tamaño del spinner */
  size?: SpinnerSize;
  /** Etiqueta para screen readers */
  ariaLabel?: string;
  /** Color del spinner (primary, white) */
  color?: 'primary' | 'white';
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
};

const colorClasses: Record<'primary' | 'white', string> = {
  primary: styles.primary,
  white: styles.white,
};

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  ariaLabel = 'Cargando',
  color = 'primary',
  className = '',
  ...props
}) => {
  return (
    <div
      className={`${styles.spinner} ${sizeClasses[size]} ${colorClasses[color]} ${className}`}
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
      {...props}
    >
      <svg
        className={styles.svg}
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <circle
          className={styles.circle}
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeOpacity="0.25"
          fill="none"
        />
        <path
          className={styles.path}
          d="M12 2a10 10 0 0 1 10 10"
          strokeLinecap="round"
        />
      </svg>
      <span className={styles.srOnly}>{ariaLabel}</span>
    </div>
  );
};

export default Spinner;