/**
 * AlertBanner - Componente de banner de alerta accesible
 * Parte del Design System UNL - APE 007
 * Variantes: success, error, warning, info
 */

import type { ReactNode } from 'react';
import styles from './AlertBanner.module.css';

export type AlertVariant = 'success' | 'error' | 'warning' | 'info';

export interface AlertBannerProps {
  /** Variante semántica del banner */
  variant: AlertVariant;
  /** Título principal de la alerta */
  title: string;
  /** Mensaje descriptivo opcional */
  message?: string;
  /** Lista de errores detallados (para variante error) */
  errors?: Array<{ code: string; message: string; field?: string | null }>;
  /** Callback al cerrar (hace el banner dismissible) */
  onDismiss?: () => void;
  /** Rol ARIA: 'alert' para error/warning (assertive), 'status' para success/info (polite) */
  role?: 'alert' | 'status';
  /** Clases CSS adicionales */
  className?: string;
  /** Texto para el botón de cerrar */
  dismissLabel?: string;
}

/**
 * Mapeo de variante a configuración de accesibilidad y iconos
 */
const variantConfig: Record<AlertVariant, { icon: ReactNode; defaultRole: 'alert' | 'status'; live: 'assertive' | 'polite' }> = {
  success: {
    icon: <span aria-hidden="true" className={styles.iconSuccess}>✓</span>,
    defaultRole: 'status',
    live: 'polite',
  },
  error: {
    icon: <span aria-hidden="true" className={styles.iconError}>✕</span>,
    defaultRole: 'alert',
    live: 'assertive',
  },
  warning: {
    icon: <span aria-hidden="true" className={styles.iconWarning}>⚠</span>,
    defaultRole: 'alert',
    live: 'assertive',
  },
  info: {
    icon: <span aria-hidden="true" className={styles.iconInfo}>ℹ</span>,
    defaultRole: 'status',
    live: 'polite',
  },
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  variant,
  title,
  message,
  errors,
  onDismiss,
  role,
  className = '',
  dismissLabel = 'Cerrar alerta',
}) => {
  const config = variantConfig[variant];
  const ariaRole = role ?? config.defaultRole;
  const ariaLive = config.live;

  return (
    <div
      className={`${styles.banner} ${styles[variant]} ${className}`}
      role={ariaRole}
      aria-live={ariaLive}
      aria-atomic="true"
    >
      <div className={styles.iconWrapper}>{config.icon}</div>
      
      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        {message && <p className={styles.message}>{message}</p>}
        
        {errors && errors.length > 0 && (
          <ul className={styles.errorList}>
            {errors.map((err, idx) => (
              <li key={idx} className={styles.errorItem}>
                <strong>{err.code}</strong>: {err.message}
                {err.field && <span className={styles.errorField}> (campo: {err.field})</span>}
              </li>
            ))}
          </ul>
        )}
      </div>

      {onDismiss && (
        <button
          type="button"
          className={styles.dismissButton}
          onClick={onDismiss}
          aria-label={dismissLabel}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      )}
    </div>
  );
};

export default AlertBanner;